import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckIn } from './components/CheckIn'
import { GardenIcon } from './components/GardenUi'
import { activities } from './data/activities'
import { emotions } from './data/emotions'
import { pictureBooks } from './data/pictureBooks'
import { getGardenRoute } from './features/navigation'
import { ActivityDetail } from './pages/ActivityPages'
import { ActivityLibrary, PondDoodle, SensoryPractice } from './pages/RestPondPages'
import HomePage from './pages/HomePage'
import { EmotionDetail, EmotionLibrary } from './pages/LearningPages'
import { StoryDetail, StoryLibrary } from './pages/PictureBookPages'
import { SecretGarden } from './pages/SecretGarden'
import { PlantCatalog } from './pages/PlantCatalog'
import { ProgressPage } from './pages/ProgressPage'
import { MoodJournal } from './pages/MoodJournal'
import { GameDetail, Playground } from './pages/PlaygroundPages'
import { games } from './data/playground'
import { createGardenProgressService } from './services/gardenProgress'
import { toGardenProgress } from './services/progressMigration'
import type { CompleteTask } from './types/gardenUi'
import type { EmotionId } from './types/materials'
import type { DrawingStroke } from './types/journal'

export default function App() {
  const [service] = useState(createGardenProgressService)
  const [state, setState] = useState(service.readState)
  const [storageStatus, setStorageStatus] = useState(service.getStorageStatus)
  const [route, setRoute] = useState(() => getGardenRoute(window.location.hash))
  const [showCheckIn, setShowCheckIn] = useState(() => !service.hasHandledCheckIn())
  const [journalPrefill, setJournalPrefill] = useState<readonly EmotionId[]>([])
  const [journalDrawing, setJournalDrawing] = useState<readonly DrawingStroke[]>()
  const main = useRef<HTMLElement>(null)
  const previousRoute = useRef(route)

  const refresh = useCallback(() => {
    setState(service.readState())
    setStorageStatus(service.getStorageStatus())
  }, [service])

  useEffect(() => {
    function changeRoute() {
      const next = getGardenRoute(window.location.hash)
      if (next !== 'journal') { setJournalPrefill([]); setJournalDrawing(undefined) }
      setRoute(next)
    }
    const unsubscribe = service.subscribe(refresh)
    window.addEventListener('hashchange', changeRoute)
    return () => {
      window.removeEventListener('hashchange', changeRoute)
      unsubscribe()
    }
  }, [refresh, service])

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

  function update<T extends unknown[], R>(action: (...args: T) => R) {
    return (...args: T) => {
      const result = action(...args)
      refresh()
      return result
    }
  }

  function closeCheckIn() {
    service.markCheckInHandled()
    refresh()
    setShowCheckIn(false)
  }

  const [area, id] = route.split('/')
  const emotion = emotions.find((item) => item.id === id)
  const story = pictureBooks.find((item) => item.id === id)
  const activity = activities.find((item) => item.id === id)
  const game = games.find((item) => item.id === id)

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
          <a className="play-link" href="#/play" aria-current={area === 'play' ? 'page' : undefined}>遊樂園</a>
          <a className="garden-link" href="#/garden" aria-current={route === 'garden' ? 'page' : undefined}>
            <GardenIcon name="sprout" /> <span>我的秘密花園</span>
          </a>
        </nav>
      </div>
    </header>
    {storageStatus !== 'persistent' && <p className="storage-notice" role="status">
      {storageStatus === 'unreadable' ? '無法讀取已儲存的進度，原始資料已保留。這次的變更只會暫存。'
        : '目前無法使用瀏覽器儲存。關閉或重新整理後，這次的進度可能消失。'}
    </p>}
    <main id="content" tabIndex={-1} className={route ? 'site-main inner-page' : 'site-main'} ref={main}>
      <div key={route}>
        {area === 'emotions' ? emotion ? <EmotionDetail emotion={emotion} completeTask={completeTask} /> : <EmotionLibrary />
          : area === 'stories' ? story ? <StoryDetail story={story} completeTask={completeTask} /> : <StoryLibrary />
            : route === 'activities/five-senses' ? <SensoryPractice completeTask={completeTask} />
              : route === 'activities/mood-doodle' ? <PondDoodle completeTask={completeTask} openJournal={(drawing) => {
                setJournalDrawing(drawing)
                window.location.hash = '#/journal'
              }} />
              : area === 'activities' ? activity ? <ActivityDetail activity={activity} completeTask={completeTask} /> : <ActivityLibrary />
              : route === 'garden/catalog' ? <PlantCatalog state={state} />
                : area === 'garden' ? <SecretGarden state={state} plantSeed={update(service.plantSeed)}
                  water={update(service.water)} reset={update(service.resetProgress)} exchangeGameSeed={update(service.exchangeGameSeed)} />
                  : area === 'progress' ? <ProgressPage state={state} claimDaily={update(service.claimDaily)}
                    claimBadge={update(service.claimBadge)} />
                    : area === 'journal' ? <MoodJournal key={journalPrefill.join(',')} prefill={journalPrefill} importedDrawing={journalDrawing} />
                      : area === 'play' ? game ? <GameDetail game={game} finish={update(service.completeGame)} /> : <Playground state={state} />
                        : <HomePage progress={toGardenProgress(state)} gamesCompleted={games.filter(({ id }) => state.games[id]).length}
                          openCheckIn={() => setShowCheckIn(true)} />}
      </div>
    </main>
    <footer className="site-footer">
      <span>小小情緒研究所</span>
    </footer>
    {showCheckIn && <CheckIn close={closeCheckIn} openJournal={(moods) => {
      closeCheckIn()
      setJournalPrefill(moods)
      window.location.hash = '#/journal'
    }} />}
  </>
}
