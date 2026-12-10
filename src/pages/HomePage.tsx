import { GardenIcon, Placeholder } from '../components/GardenUi'
import { areas } from '../features/navigation'
import type { GardenProgress } from '../types/progress'

const tones = ['green', 'yellow', 'blue', 'pink']

export default function HomePage({ progress, openCheckIn }: { progress: GardenProgress; openCheckIn: () => void }) {
  return <>
    <section className="hero" aria-labelledby="welcome-title">
      <div className="hero-copy">
        <h1 id="welcome-title"><span lang="en">Mood Garden</span><span>小小情緒研究所</span></h1>
        <p>每一種心情，都值得被好好照顧。</p>
        <button className="primary check-in-button" onClick={openCheckIn}><GardenIcon name="heart" /> 心情簽到</button>
      </div>
      <div className="hero-graphic" aria-hidden="true">
        <div className="hero-sun"><GardenIcon name="sun" /></div>
        <div className="hero-leaf"><GardenIcon name="sprout" /></div>
        <div className="hero-flower"><GardenIcon name="flower" /></div>
      </div>
    </section>
    <section className="home-areas" aria-labelledby="areas-title">
      <h2 id="areas-title">今天想去哪裡？</h2>
      <div className="area-grid">
        {areas.map((area, index) => <a className={`area-tile tone-${tones[index]}`} key={area.id} href={`#/${area.id}`}>
          <Placeholder tone={tones[index]} icon={area.icon} />
          <span className="area-copy"><strong>{area.title}</strong><span>{area.description}</span></span>
          <span className="tile-arrow" aria-hidden="true">→</span>
        </a>)}
      </div>
    </section>
    <section className="progress-summary" aria-labelledby="progress-title">
      <h2 id="progress-title">我的學習進度</h2>
      <dl className="stat-grid">
        <div><dt>已完成學習任務</dt><dd>{progress.completedTaskIds.length} <span>個</span></dd></div>
        <div><dt>已種植植物</dt><dd>{progress.plantedPlantIds.length} <span>株</span></dd></div>
        <div><dt>尚未種植的種子</dt><dd>{progress.earnedSeedIds.length - progress.plantedPlantIds.length} <span>顆</span></dd></div>
      </dl>
    </section>
  </>
}
