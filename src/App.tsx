import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckIn } from './components/CheckIn'
import { GardenIcon, PageTitle } from './components/GardenUi'
import { activities } from './data/activities'
import { emotions } from './data/emotions'
import { stories } from './data/stories'
import { getGardenRoute } from './features/navigation'
import { ActivityDetail, ActivityLibrary } from './pages/ActivityPages'
import HomePage from './pages/HomePage'
import { EmotionDetail, EmotionLibrary, StoryDetail, StoryLibrary } from './pages/LearningPages'
import { SecretGarden } from './pages/SecretGarden'
import { createGardenProgressService, GARDEN_PROGRESS_KEY } from './services/gardenProgress'
import type { CompleteTask } from './types/gardenUi'
import type { PlantId } from './types/materials'

export default function App() {
  const [service] = useState(createGardenProgressService)
  const [progress, setProgress] = useState(service.readProgress)
  const [persistent, setPersistent] = useState(service.isPersistent)
  const [route, setRoute] = useState(() => getGardenRoute(window.location.hash))
  const [showCheckIn, setShowCheckIn] = useState(() => !service.hasHandledCheckIn())
  const main = useRef<HTMLElement>(null)
  const previousRoute = useRef(route)

  const refresh = useCallback(() => {
    setProgress(service.readProgress())
    setPersistent(service.isPersistent())
  }, [service])

  useEffect(() => {
    function changeRoute() { setRoute(getGardenRoute(window.location.hash)) }
    function sync(event: StorageEvent) {
      if (event.key === GARDEN_PROGRESS_KEY || event.key === null) refresh()
    }
    window.addEventListener('hashchange', changeRoute)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', changeRoute)
      window.removeEventListener('storage', sync)
    }
  }, [refresh])

  useEffect(() => {
    if (previousRoute.current === route) return
    previousRoute.current = route
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [route])

  const completeTask: CompleteTask = useCallback((id) => {
    const reward = service.completeTask(id)
    refresh()
    return reward
  }, [service, refresh])

  function plantSeed(id: PlantId) {
    const planted = service.plantSeed(id)
    refresh()
    return planted
  }

  function closeCheckIn() {
    service.markCheckInHandled()
    refresh()
    setShowCheckIn(false)
  }

  const [area, id] = route.split('/')
  const emotion = emotions.find((item) => item.id === id)
  const story = stories.find((item) => item.id === id)
  const activity = activities.find((item) => item.id === id)

  return <>
    <a className="skip-link" href="#content" onClick={(event) => {
      event.preventDefault()
      main.current?.focus()
      main.current?.scrollIntoView()
    }}>跳到主要內容</a>
    <header className="site-header">
      <div className="header-inner">
        <a href="#/" className="brand" aria-label="Mood Garden 首頁"><span className="brand-mark"><GardenIcon name="sprout" /></span>
          <span>Mood Garden<span className="brand-subtitle">小小情緒研究所</span></span>
        </a>
        <nav aria-label="網站導覽">
          <a className="home-link" href="#/" aria-current={!route ? 'page' : undefined}>首頁</a>
          <a className="garden-link" href="#/garden" aria-current={route === 'garden' ? 'page' : undefined}>
            <GardenIcon name="sprout" /> <span>我的秘密花園</span>
          </a>
        </nav>
      </div>
    </header>
    {!persistent && <p className="storage-notice" role="status">目前無法使用瀏覽器儲存。關閉或重新整理後，這次的進度可能消失。</p>}
    <main id="content" tabIndex={-1} className={route ? 'site-main inner-page' : 'site-main'} ref={main}>
      <div key={route}>
        {area === 'emotions' ? emotion ? <EmotionDetail emotion={emotion} completeTask={completeTask} /> : <EmotionLibrary />
          : area === 'stories' ? story ? <StoryDetail story={story} completeTask={completeTask} /> : <StoryLibrary />
            : area === 'activities' ? activity ? <ActivityDetail activity={activity} completeTask={completeTask} /> : <ActivityLibrary />
              : area === 'garden' ? <SecretGarden progress={progress} plantSeed={plantSeed} reset={() => {
                service.resetProgress()
                refresh()
              }} />
                : area === 'teacher' ? <PageTitle title="教師研究室" description="功能準備中" back={{ to: '', label: '回首頁' }} />
                  : <HomePage progress={progress} openCheckIn={() => setShowCheckIn(true)} />}
      </div>
    </main>
    <footer className="site-footer">
      <span>小小情緒研究所</span>
      <a href="#/teacher">教師研究室</a>
    </footer>
    {showCheckIn && <CheckIn close={closeCheckIn} />}
  </>
}
