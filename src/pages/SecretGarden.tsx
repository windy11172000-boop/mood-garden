import { useState } from 'react'
import { GardenDialog } from '../components/GardenDialog'
import { GardenIcon, PageTitle } from '../components/GardenUi'
import { GardenLandscape } from '../components/GardenLandscape'
import { PlantPortrait } from '../components/PlantPortrait'
import { plantCatalog } from '../data/exploration'
import { collectionOverview } from '../features/collectionOverview'
import { nextStage, plotLayout, stageNames, type Planted } from '../features/gardenGrowth'
import type { PlantId } from '../types/materials'
import type { GardenProgressV3 } from '../types/progress'

export function SecretGarden({ state, plantSeed, water, reset, exchangeGameSeed }: {
  state: GardenProgressV3; plantSeed: (id: PlantId, plot: number) => boolean
  water: (id: PlantId, stage: Planted['stage']) => Planted['stage'] | null; reset: () => void
  exchangeGameSeed: () => boolean
}) {
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState('')
  const [seed, selectSeed] = useState<PlantId>()
  const [selected, selectPlant] = useState<PlantId>()
  const [splash, setSplash] = useState(0)
  const [celebrated, setCelebrated] = useState<PlantId>()
  const plots = plotLayout(state.plants)
  const inventory = plantCatalog.filter(({ id }) => state.plants[id]?.stage === 'seed')
  const selectedSeed = inventory.find(({ id }) => id === seed)
  const plant = plantCatalog.find(({ id }) => id === selected)
  const current = selected ? state.plants[selected] : undefined
  const grown = current && current.stage !== 'seed' ? current : undefined
  const next = grown && nextStage(grown.stage)
  const resources = state.growthResources ?? 0
  const { blooms, unlocked, total } = collectionOverview(state.plants)

  return <>
    <div className="garden-heading">
      <PageTitle title="我的秘密花園" description="把學習得來的種子種下，陪它慢慢長大。" />
      <a href="#/garden/catalog" className="button">植物圖鑑已解鎖 {unlocked}／{total}</a>
    </div>
    <div className="garden-workspace">
      <section className="seed-tray" aria-labelledby="seed-tray-title">
        <h2 id="seed-tray-title">種子袋</h2>
        <p>待種 {inventory.length} 顆 · 露水 {resources} 滴</p>
        {state.gameSeedReserve ? <button onClick={() => {
          if (exchangeGameSeed()) setNotice('已用一顆備用種子換取一滴成長露水。')
        }}>備用種子 {state.gameSeedReserve} 顆 · 換一滴露水</button> : null}
        {inventory.length ? <ul className="seed-list">
          {inventory.map(({ id, name }) => <li key={id}><button aria-pressed={seed === id} aria-label={`選擇${name}種子`}
            onClick={() => { selectSeed(seed === id ? undefined : id); setNotice(seed === id ? '已取消選取種子。' : `已選擇${name}，請點一格空花圃。`) }}>
            <GardenIcon name="seed" /> {name}
          </button></li>)}
        </ul> : <p>種子袋目前是空的。<a href="#/progress">找一個探索任務</a>，帶種子回來。</p>}
      </section>
      <section className="garden-board" aria-label="花園場景">
        <GardenLandscape />
        <div className="garden-sign"><strong>花圃</strong><span>開花 {blooms} 株</span></div>
        <div className="garden-plots">
          {plots.map((id, index) => {
            const item = plantCatalog.find((entry) => entry.id === id)
            const stage = id ? state.plants[id]?.stage : undefined
            return <button key={index} type="button" className={`garden-plot ${item ? 'occupied' : 'vacant'} ${celebrated === id && id ? 'just-bloomed' : ''}`}
              aria-pressed={Boolean(id && selected === id)}
              aria-label={item && stage ? `花圃 ${index + 1}，${item.name}，${stageNames[stage]}` : `空花圃 ${index + 1}`}
              onClick={() => {
                setSplash(0)
                if (item) { selectPlant(item.id); return }
                if (!selectedSeed) { setNotice('先從種子袋挑一顆種子。'); return }
                if (!plantSeed(selectedSeed.id, index)) { setNotice('這個位置現在不能種植，請再選一次。'); return }
                selectPlant(selectedSeed.id)
                selectSeed(undefined)
                setNotice(`種下了${selectedSeed.name}！可以澆第一次水了。`)
              }}>
              {item && stage ? <><PlantPortrait key={stage} id={item.id} stage={stage} /><span>{item.name}</span></>
                : <span className="empty-plot">{selectedSeed ? '種在這裡' : '空花圃'}</span>}
            </button>
          })}
        </div>
      </section>
      <aside className="garden-notes" aria-labelledby="garden-note-title">
        <h2 id="garden-note-title">{plant && grown ? plant.name : '照顧手記'}</h2>
        {plant && grown ? <>
          <div className="care-portrait">
            <PlantPortrait id={plant.id} stage={grown.stage} />
            {splash > 0 && <span key={splash} className="watering-action" aria-hidden="true">
              <svg viewBox="0 0 76 55"><path d="M52 20q25-12 17 9l-11 8M29 40 13 22l-8 6 22 22" fill="none" stroke="#476957" strokeWidth="5" strokeLinecap="round" />
                <path d="M25 18h34l-5 31H29z" fill="#aac4ac" stroke="#476957" strokeWidth="3" /><path d="M33 25v13" stroke="#e9f1ce" strokeWidth="3" strokeLinecap="round" /></svg>
              <span className="watering-drops"><i /><i /><i /></span>
            </span>}
          </div>
          <p><strong>現在是{stageNames[grown.stage]}</strong></p>
          <p>{plant.description}</p>
          {next ? <>
            <p>{grown.stage === 'planted' ? '第一次澆水就能發芽，不消耗露水。' : `使用一滴成長露水，澆水後會變成${stageNames[next]}。`}</p>
            <button className="primary" disabled={grown.stage !== 'planted' && resources < 1}
              onClick={() => {
                const stage = water(plant.id, grown.stage)
                if (!stage) return
                setSplash((value) => value + 1)
                if (stage === 'bloomed') setCelebrated(plant.id)
                setNotice(`${plant.name}${stage === 'bloomed' ? '開花了！' : `長成${stageNames[stage]}了！`}`)
              }}>澆水</button>
            {grown.stage !== 'planted' && resources < 1 && <p><a href="#/progress">完成探索取得露水</a></p>}
          </> : <p>花已經開了。{plant.encouragement}</p>}
        </> : <>
          <p>從種子袋選種子，再點一格空花圃。想查看照顧方法，就點一下植物。</p>
          <ol className="growth-steps"><li>種子</li><li>嫩芽</li><li>幼苗</li><li>開花</li></ol>
          <p>第一次澆水會發芽，之後每次消耗一滴成長露水。露水可從首次學習或每日探索取得。</p>
        </>}
        <p className="garden-feedback" role="status">{notice}</p>
      </aside>
    </div>
    <section className="panel reset-panel">
      <h2>本機進度</h2><p>花園與學習紀錄只儲存在這個瀏覽器。</p>
      <button onClick={() => setConfirmReset(true)}>重置學習進度</button>
    </section>
    {confirmReset && <GardenDialog title="確定要重置學習進度嗎？" close={() => setConfirmReset(false)}>
      <p>這會清除這個瀏覽器的學習任務、遊戲、徽章、每日探索、種子、植物、露水和心情簽到標記。重置後無法復原。心情手帳的日記與塗鴉會保留。</p>
      <div className="actions">
        <button onClick={() => setConfirmReset(false)}>保留進度</button>
        <button className="primary" onClick={() => {
          reset()
          selectPlant(undefined)
          selectSeed(undefined)
          setNotice('學習進度已重置。')
          setConfirmReset(false)
        }}>確認重置</button>
      </div>
    </GardenDialog>}
  </>
}
