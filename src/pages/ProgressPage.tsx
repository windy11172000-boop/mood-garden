import { useEffect, useState } from 'react'
import { PageTitle } from '../components/GardenUi'
import { ExplorationBadge } from '../components/ExplorationBadge'
import { GameBadge } from '../components/PlaygroundIllustrations'
import { games } from '../data/playground'
import { TaskReward } from '../components/TaskReward'
import { badges, dailyMissions, type BadgeId, type DailyMissionId } from '../data/exploration'
import { allLearningTasks } from '../data/tasks'
import { activityCount } from '../features/gardenGrowth'
import { localDateKey } from '../features/localDate'
import { collectionOverview } from '../features/collectionOverview'
import type { PlantId } from '../types/materials'
import type { GardenProgressV3 } from '../types/progress'

export function ProgressPage({ state, claimDaily, claimBadge }: {
  state: GardenProgressV3
  claimDaily: (id: DailyMissionId) => boolean
  claimBadge: (id: BadgeId) => boolean
}) {
  const [today, setToday] = useState(localDateKey)
  const [notice, setNotice] = useState('')
  const [reward, setReward] = useState<PlantId>()
  useEffect(() => {
    const refresh = () => setToday(localDateKey())
    const timer = window.setInterval(refresh, 1000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  const { unlocked, total } = collectionOverview(state.plants)
  const tracks = ([
    ['emotion', '情緒圖鑑'], ['story', '校園故事'], ['activity', '休憩活動'],
  ] as const).map(([kind, label]) => ({
    label, count: activityCount(state, kind), max: allLearningTasks.filter((task) => task.kind === kind).length,
  }))
  return <>
    <PageTitle title="我的探索手帳" description="回顧做過的練習，選一件今天想探索的事。" />
    <ul className="exploration-tracks">
      {[...tracks, { label: '植物圖鑑已解鎖', count: unlocked, max: total }].map(({ label, count, max }) => <li key={label}>
        <span>{label} <strong>{count}／{max}</strong></span>
        <progress aria-label={label} value={count} max={max} />
      </li>)}
    </ul>
    <div className="exploration-spread">
      <section className="exploration-paper">
        <h2>每日探索</h2><p className="muted"><time dateTime={today}>{today}</time> · 可用成長露水 {state.growthResources ?? 0} 滴</p>
        <ul className="exploration-list">
          {dailyMissions.map((mission) => {
            const done = state.dailyExploration[today]?.some((id) => id.startsWith(`${mission.id}.`))
            const claimed = state.claimedDaily?.[today]?.includes(mission.id)
            return <li key={mission.id}>
              <div><strong>{mission.name}</strong><small className={claimed ? 'mission-stamp' : undefined}>{claimed ? '今日已領取' : done ? '已完成，可領獎勵' : '還沒探索'}</small></div>
              {claimed ? null : done ? <button onClick={() => {
                if (claimDaily(mission.id)) {
                  setReward(state.plants[mission.seed] ? undefined : mission.seed)
                  setNotice('獲得一滴成長露水。')
                }
              }}>領取獎勵</button> : <a className="button" href={`#/${mission.area}`}>去探索</a>}
            </li>
          })}
        </ul>
        <p className="muted small">每項任務首次領取另有一種種子，每天可各領一滴露水。</p>
      </section>
      <section className="exploration-paper">
        <h2>探索徽章</h2>
        <ul className="exploration-list badges">
          {badges.map((badge) => {
            const claimed = state.achievementIds.includes(badge.id)
            const count = activityCount(state, badge.kind)
            const ready = !claimed && count >= badge.count
            return <li key={badge.id} className={claimed ? 'badge-earned' : ready ? 'badge-ready' : 'badge-locked'}>
              <ExplorationBadge id={badge.id} earned={claimed || ready} />
              <div><strong>{badge.name}</strong><small>{badge.hint}</small>
                <small className="badge-state">{claimed ? '已取得' : ready ? '可領取' : `尚未取得 ${count}／${badge.count}`}</small></div>
              {ready && <button onClick={() => {
                if (claimBadge(badge.id)) {
                  setReward(badge.seed)
                  setNotice(`已領取「${badge.name}」徽章。`)
                }
              }}>領取徽章</button>}
            </li>
          })}
        </ul>
      </section>
    </div>
    <p role="status">{notice}</p>
    <TaskReward reward={reward} />
    <section className="exploration-paper learning-history game-passport">
      <h2>遊樂園探索</h2>
      <p>已完成 {games.filter(({ id }) => state.games[id]).length}／{games.length} 款</p>
      <ul>{games.map((game) => <li key={game.id}>
        <span className={state.achievementIds.includes(`game.${game.id}`) ? undefined : 'unearned'}><GameBadge id={game.id} /></span>
        <div><a href={`#/play/${game.id}`}>{game.name}</a><small>{state.games[game.id] ? `已取得「${game.badge}」` : '還沒探索'}</small></div>
      </li>)}</ul>
    </section>
    <section className="exploration-paper learning-history">
      <h2>已完成的練習</h2>
      {state.completedTaskIds.length
        ? <ul>{allLearningTasks.filter(({ id }) => state.completedTaskIds.includes(id)).map(({ id, title }) => <li key={id}>{title}</li>)}</ul>
        : <p>從任一學習區完成一個任務，就能在這裡看見紀錄。</p>}
      <a href="#/garden/catalog">打開植物圖鑑</a>
    </section>
  </>
}
