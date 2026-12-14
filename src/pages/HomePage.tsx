import { GardenIcon } from '../components/GardenUi'
import { GameAnimal } from '../components/StoryScene'
import { TownLandscape, TownLandmark, type Landmark } from '../components/TownArtwork'
import { dailyMissions } from '../data/exploration'
import { areas } from '../features/navigation'
import { collectionOverview } from '../features/collectionOverview'
import { localDateKey } from '../features/localDate'
import type { GardenProgressV3 } from '../types/progress'

const destinations: readonly { id: string; title: string; art: Landmark }[] = [
  { ...areas[0], art: 'library' },
  { ...areas[1], art: 'bookshop' },
  { ...areas[2], art: 'pond' },
  { id: 'play', title: '情緒遊樂園', art: 'play' },
  { ...areas[3], art: 'garden' },
  { id: 'journal', title: '我的心情手帳', art: 'journal' },
  { id: 'progress', title: '我的探索手帳', art: 'progress' },
]

export default function HomePage({ state, openCheckIn }: { state: GardenProgressV3; openCheckIn: () => void }) {
  const today = localDateKey()
  const { unlocked, total, blooms, seeds } = collectionOverview(state.plants)
  return <>
    <section className="town-intro" aria-labelledby="welcome-title">
      <div>
        <h1 id="welcome-title">情緒探索小鎮</h1>
        <p>每一種心情，都值得被好好照顧。</p>
      </div>
      <button className="check-in-button" onClick={openCheckIn}><GardenIcon name="heart" /> 心情簽到</button>
    </section>
    <nav className="town-map" aria-label="探索小鎮地圖">
      <TownLandscape />
      <div className="town-guide" aria-hidden="true"><GameAnimal id="rabbit" mood="happy" /></div>
      <ul className="town-stop-list">
        {destinations.map(({ id, title, art }) => <li className={`town-stop stop-${art}`} key={id}>
          <a href={`#/${id}`}><TownLandmark id={art} /><span>{title}</span></a>
        </li>)}
      </ul>
    </nav>
    <div className="town-notes">
      <section aria-labelledby="town-missions-title">
        <h2 id="town-missions-title">今日探索</h2>
        <ul className="town-missions">
          {dailyMissions.map(({ id, name, area }) => {
            const claimed = state.claimedDaily?.[today]?.includes(id)
            const completed = state.dailyExploration[today]?.some((task) => task.startsWith(`${id}.`))
            return <li key={id}><a href={`#/${completed ? 'progress' : area}`}>{name}</a>
              <small>{claimed ? '已領取' : completed ? '可領獎勵' : '可探索'}</small></li>
          })}
        </ul>
      </section>
      <section aria-labelledby="town-garden-title">
        <h2 id="town-garden-title">花園手記</h2>
        <p>圖鑑已解鎖 <strong>{unlocked}／{total}</strong> 種</p>
        <p>已開花 {blooms} 株，待種 {seeds} 顆</p>
        <p>已完成 {state.completedTaskIds.length} 項學習任務</p>
        <a href="#/garden">去照顧植物</a>
      </section>
    </div>
  </>
}
