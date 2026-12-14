import { GardenIcon, Placeholder } from '../components/GardenUi'
import { JournalBotanical } from '../components/JournalBotanical'
import { ProgressStats } from '../components/ProgressStats'
import { areas } from '../features/navigation'
import type { GardenProgress } from '../types/progress'

const tones = ['green', 'yellow', 'blue', 'pink']

export default function HomePage({ progress, gamesCompleted, openCheckIn }: { progress: GardenProgress; gamesCompleted: number; openCheckIn: () => void }) {
  return <>
    <section className="hero" aria-labelledby="welcome-title">
      <div className="hero-copy">
        <h1 id="welcome-title"><span lang="en">Mood Garden</span><span>小小情緒研究所</span></h1>
        <p>每一種心情，都值得被好好照顧。</p>
        <div className="actions">
          <button className="primary check-in-button" onClick={openCheckIn}><GardenIcon name="heart" /> 心情簽到</button>
          <a className="button" href="#/journal">我的心情手帳</a>
        </div>
      </div>
      <div className="hero-graphic" aria-hidden="true">
        <JournalBotanical />
      </div>
    </section>
    <section className="home-areas" aria-labelledby="areas-title">
      <h2 id="areas-title">今天想去哪裡？</h2>
      <div className="area-grid">
        {areas.map((area, index) => <a className={`area-tile tone-${tones[index]}`} key={area.id} href={`#/${area.id}`}>
          <Placeholder tone={tones[index]} icon={area.icon} />
          <span className="area-copy"><strong>{area.title}</strong><span>{area.description}</span></span>
        </a>)}
        <a className="area-tile tone-purple" href="#/play"><Placeholder tone="purple" icon="sun" />
          <span className="area-copy"><strong>情緒遊樂園</strong><span>翻翻牌、找線索，挑一件合適的心情工具。</span></span>
        </a>
      </div>
    </section>
    <section className="progress-summary" aria-labelledby="progress-title">
      <h2 id="progress-title">我的學習進度</h2>
      <ProgressStats items={[
        { label: '已完成學習任務', value: <>{progress.completedTaskIds.length} <span>個</span></> },
        { label: '已種植植物', value: <>{progress.plantedPlantIds.length} <span>株</span></> },
        { label: '尚未種植的種子', value: <>{progress.earnedSeedIds.length - progress.plantedPlantIds.length} <span>顆</span></> },
        { label: '遊樂園探索', value: <>{gamesCompleted} <span>款</span></> },
      ]} />
      <a className="button" href="#/progress">打開探索手帳</a>
    </section>
  </>
}
