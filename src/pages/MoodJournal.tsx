import { useEffect, useState } from 'react'
import { GardenDialog } from '../components/GardenDialog'
import { GardenIcon, PageTitle } from '../components/GardenUi'
import { JournalBotanical } from '../components/JournalBotanical'
import { DrawingPreview, MoodDrawing } from '../components/MoodDrawing'
import { MoodFace, MoodStickers } from '../components/MoodStickers'
import { emotions } from '../data/emotions'
import { calendarDates, shiftMonth, weekDates, weeklyReview } from '../features/journalDates'
import { localDateKey } from '../features/localDate'
import { createJournalStorage, JOURNAL_KEY, type JournalResult } from '../services/journal'
import { bodySignals, noteLimit, selfTalkLimit, situations, type DrawingStroke, type JournalDraft, type JournalEntry } from '../types/journal'
import type { EmotionId } from '../types/materials'

const tabs = [['write', '寫一筆'], ['calendar', '心情月曆'], ['week', '每週回顧']] as const
const intensities = [['1', '一點點'], ['2', '有一點'], ['3', '感覺得到'], ['4', '很明顯'], ['5', '很強烈']] as const

function dateLabel(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return `${year} 年 ${month} 月 ${day} 日`
}

function toggle<T>(values: readonly T[], id: T) {
  return values.includes(id) ? values.filter((value) => value !== id) : [...values, id]
}

function errorMessage(result: JournalResult) {
  if (result === 'full') return '日記空間已滿。你可以刪除不需要的舊紀錄再試。這次的內容仍在畫面上。'
  if (result === 'conflict') return '這筆日記可能已在另一個分頁更改。這次的內容仍在畫面上，請先查看月曆的版本。'
  if (result === 'invalid') return '請選至少一種心情，再檢查文字與塗鴉是否超出上限。'
  return '目前無法存取本機日記。這次的內容仍在畫面上，請保留此頁後再試。'
}

export function MoodJournal({ prefill = [], importedDrawing }: {
  prefill?: readonly EmotionId[]; importedDrawing?: readonly DrawingStroke[]
}) {
  const [storage] = useState(createJournalStorage)
  const [entries, setEntries] = useState(storage.read)
  const [tab, setTab] = useState<typeof tabs[number][0]>('write')
  const [day, setDay] = useState(localDateKey)
  const [month, setMonth] = useState(() => shiftMonth(localDateKey(), 0))
  const [week, setWeek] = useState(0)
  const [draft, setDraft] = useState<JournalDraft>(() => ({ date: day, emotions: prefill, drawing: importedDrawing }))
  const [editing, setEditing] = useState<JournalEntry>()
  const [draftId, setDraftId] = useState(() => crypto.randomUUID())
  const [drawing, setDrawing] = useState(false)
  const [confirmation, setConfirmation] = useState<JournalEntry | 'all'>()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState(false)
  const today = localDateKey()
  const records = entries ?? []

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === JOURNAL_KEY || event.key === null) setEntries(storage.read())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [storage])

  function open(date: string, entry?: JournalEntry) {
    setEditing(entry)
    setDraftId(crypto.randomUUID())
    setDraft(entry ?? { date, emotions: [] })
    setNotice('')
    setError(false)
    setTab('write')
  }

  function showResult(result: JournalResult, message: string) {
    setError(result !== 'ok')
    setNotice(result === 'ok' ? message : errorMessage(result))
    if (result === 'ok') setEntries(storage.read())
  }

  function save() {
    const result = editing ? storage.edit(editing, draft) : storage.add(draft, draftId)
    showResult(result, editing ? '這筆日記已更新。' : '這筆心情已收進手帳。')
    if (result !== 'ok') return
    setDay(draft.date)
    setMonth(shiftMonth(draft.date, 0))
    setEditing(undefined)
    setDraft({ date: draft.date, emotions: [] })
    setDraftId(crypto.randomUUID())
    setTab('calendar')
  }

  const dayEntries = records.filter(({ date }) => date === day)
  const weeks = weekDates(today, week)
  const review = weeklyReview(records, weeks)

  return <div className="mood-journal">
    <div className="journal-cover">
      <PageTitle title="我的心情手帳" description="把今天的心情貼在紙上，慢慢看看自己需要什麼。" />
      <JournalBotanical />
    </div>
    <p className="journal-privacy"><GardenIcon name="book" /> 日記只留在這個瀏覽器。共用平板上的其他人可能看見，請避免寫入姓名或聯絡資訊。</p>
    <nav className="journal-tabs" aria-label="心情手帳分頁">
      {tabs.map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id}
        onClick={() => { setTab(id); setNotice(''); setError(false) }}>{label}</button>)}
    </nav>
    {entries === null && <p role="status">目前無法讀取本機日記。這個畫面不會覆寫原有紀錄。</p>}
    <div className={error ? 'journal-message journal-error' : 'journal-message'} role="status">{notice}</div>
    {tab === 'write' && <form className="journal-paper journal-compose" onSubmit={(event) => { event.preventDefault(); save() }}>
      <header className="journal-section-heading"><div><h2>{editing ? '編輯這筆心情' : '今天的心情貼紙'}</h2><p>{dateLabel(draft.date)}</p></div>
        {editing && <button type="button" onClick={() => { open(day); setTab('calendar') }}>取消編輯</button>}
      </header>
      <p>選一個或多個心情。下面的內容都可以略過。</p>
      <MoodStickers selected={draft.emotions} change={(values) => setDraft({ ...draft, emotions: values })} />
      <fieldset className="journal-field">
        <legend>這份感覺有多明顯？</legend>
        <div className="journal-intensity">
          {intensities.map(([level, label]) => <button type="button" key={level} aria-pressed={String(draft.intensity) === level}
            onClick={() => setDraft({ ...draft, intensity: String(draft.intensity) === level ? undefined : Number(level) as NonNullable<JournalDraft['intensity']> })}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r={3 + Number(level)} /><path d="M12 5q-5 4 0 14 5-7 0-14Z" /></svg>{label}
          </button>)}
        </div>
      </fieldset>
      <div className="journal-prompts">
        <fieldset className="journal-field"><legend>剛剛在做什麼？</legend>
          <div className="journal-chips">{situations.map(([id, label]) => <button key={id} type="button" aria-pressed={draft.situations?.includes(id) ?? false}
            onClick={() => setDraft({ ...draft, situations: toggle(draft.situations ?? [], id) })}>{label}</button>)}</div>
        </fieldset>
        <fieldset className="journal-field"><legend>身體有什麼感覺？</legend>
          <div className="journal-chips">{bodySignals.map(([id, label]) => <button key={id} type="button" aria-pressed={draft.bodySignals?.includes(id) ?? false}
            onClick={() => setDraft({ ...draft, bodySignals: toggle(draft.bodySignals ?? [], id) })}>{label}</button>)}</div>
        </fieldset>
      </div>
      <label className="journal-text">今天想對自己說的話
        <textarea maxLength={selfTalkLimit} rows={2} value={draft.selfTalk ?? ''} onChange={(event) => setDraft({ ...draft, selfTalk: event.target.value })} />
      </label>
      <label className="journal-text">想再寫一點
        <textarea maxLength={noteLimit} rows={3} value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
      </label>
      {draft.drawing?.length ? <DrawingPreview strokes={draft.drawing} /> : null}
      <div className="actions">
        <button type="button" onClick={() => setDrawing(true)}>{draft.drawing?.length ? '繼續塗鴉' : '畫下我的心情'}</button>
        <button type="submit" className="primary" disabled={!draft.emotions.length}>儲存這筆日記</button>
      </div>
      {error && notice && <p className="journal-error" role="alert">{notice}</p>}
    </form>}
    {tab === 'calendar' && <div className="journal-spread">
      <section className="journal-paper journal-calendar">
        <div className="journal-section-heading">
          <button type="button" aria-label="上一個月" onClick={() => { const next = shiftMonth(month, -1); setMonth(next); setDay(next) }}>‹</button>
          <h2>{dateLabel(month).replace(/ 1 日$/, '')}</h2>
          <button type="button" aria-label="下一個月" onClick={() => { const next = shiftMonth(month, 1); setMonth(next); setDay(next) }}>›</button>
        </div>
        <div className="journal-calendar-grid" key={month}>
          {'一二三四五六日'.split('').map((value) => <span className="journal-weekday" key={value}>{value}</span>)}
          {calendarDates(month).map((date, index) => {
            if (!date) return <span key={`blank-${index}`} />
            const daily = records.filter((entry) => entry.date === date)
            return <button type="button" key={date} aria-label={`${dateLabel(date)}${daily.length ? `，${daily.length} 筆` : ''}`}
              aria-current={date === today ? 'date' : undefined} aria-pressed={date === day} onClick={() => setDay(date)}>
              <span>{Number(date.slice(-2))}</span>
              {daily[0] && <MoodFace id={daily[0].emotions[0]} />}{daily.length > 1 && <small>{daily.length}</small>}
            </button>
          })}
        </div>
      </section>
      <section className="journal-paper journal-day" aria-labelledby="journal-day">
        <h2 id="journal-day">{dateLabel(day)}</h2>
        <button className="button" onClick={() => open(day)}>新增這天的日記</button>
        {dayEntries.length === 0 ? <p>這一天還沒有心情貼紙。</p> : dayEntries.map((entry) =>
          <article className="journal-entry" key={entry.id}>
            <div className="journal-entry-moods">{entry.emotions.map((id) => <span key={id}><MoodFace id={id} />{emotions.find((mood) => mood.id === id)?.name}</span>)}</div>
            {entry.intensity && <p>感覺 {intensities[entry.intensity - 1][1]}</p>}
            {entry.situations?.length ? <p>{situations.filter(([id]) => entry.situations?.includes(id)).map(([, name]) => name).join('、')}</p> : null}
            {entry.bodySignals?.length ? <p>{bodySignals.filter(([id]) => entry.bodySignals?.includes(id)).map(([, name]) => name).join('、')}</p> : null}
            {entry.selfTalk && <blockquote>{entry.selfTalk}</blockquote>}
            {entry.note && <p className="journal-note">{entry.note}</p>}
            {entry.drawing?.length ? <DrawingPreview strokes={entry.drawing} /> : null}
            <div className="actions"><button onClick={() => open(day, entry)}>編輯</button>
              <button onClick={() => setConfirmation(entry)}>刪除這筆</button></div>
          </article>)}
      </section>
    </div>}
    {tab === 'week' && <section className="journal-paper journal-review">
      <div className="journal-section-heading"><button aria-label="上一週" onClick={() => setWeek(week - 1)}>‹</button>
        <h2>{weeks[0]} ～ {weeks[6]}</h2>
        <button aria-label="下一週" disabled={week === 0} onClick={() => setWeek(week + 1)}>›</button></div>
      <div className="journal-review-title"><div><h3>這週的心情足跡</h3><p>記錄了 <strong>{review.days}</strong> 天，共 {review.total} 筆。</p></div><JournalBotanical /></div>
      {review.total ? <div className="journal-prompts">
        <section><h3>出現過的心情</h3>
          <ul className="journal-feelings">{emotions.filter(({ id }) => review.feelings[id]).map(({ id, name, themeColor }) =>
            <li key={id}><MoodFace id={id} /><span>{name}</span><span className="journal-bar" aria-hidden="true">
              <span style={{ width: `${review.feelings[id] / review.total * 100}%`, backgroundColor: themeColor.hex }} />
            </span><span>{review.feelings[id]} 次</span></li>)}</ul>
          <p className="small muted">一筆可以選多種心情，各自計一次。</p>
        </section>
        <section><h3>記下的生活情境</h3>
          {review.situations.length ? <ul>{review.situations.map(([id, count]) =>
            <li key={id}>{situations.find(([key]) => key === id)?.[1]} · {count} 次</li>)}</ul> : <p>這週的日記沒有填寫生活情境。</p>}
          <h3>想照顧自己時</h3>
          {(review.feelings.nervous || review.feelings.angry || review.feelings.afraid)
            ? <a className="button" href="#/activities/flower-breathing">試試花朵呼吸法</a>
            : <a className="button" href="#/activities/kind-words">挑一張暖心語句卡</a>}
        </section>
      </div> : <p>這週沒有日記。你可以在想記錄的時候再回來。</p>}
      <p className="journal-encouragement">每一種心情，都值得被好好照顧。你可以用自己的步調練習。</p>
    </section>}
    <div className="journal-delete"><button onClick={() => setConfirmation('all')}>清除全部日記</button></div>
    {drawing && <GardenDialog title="畫下我的心情" close={() => setDrawing(false)}>
      <MoodDrawing strokes={draft.drawing ?? []} change={(strokes) => setDraft({ ...draft, drawing: strokes })} close={() => setDrawing(false)} />
    </GardenDialog>}
    {confirmation && <GardenDialog title={confirmation === 'all' ? '確定要清除全部日記嗎？' : '確定要刪除這筆日記嗎？'}
      close={() => setConfirmation(undefined)}>
      <p>{confirmation === 'all' ? '這會清除這個瀏覽器的所有心情日記及附在日記裡的塗鴉。' : '這會刪除這筆日記及附在裡面的塗鴉。'}刪除後無法復原。植物、種子、徽章和學習進度會保留。</p>
      <div className="actions"><button onClick={() => setConfirmation(undefined)}>取消</button>
        <button className="primary" onClick={() => {
          const result = confirmation === 'all' ? storage.clear() : storage.remove(confirmation)
          if (result === 'ok' && (confirmation === 'all' || editing?.id === confirmation.id)) {
            open(day)
            setTab('calendar')
          }
          showResult(result, confirmation === 'all' ? '本機日記已清除。' : '這筆日記已刪除。')
          setConfirmation(undefined)
        }}>{confirmation === 'all' ? '確認清除全部日記' : '確認刪除'}</button></div>
    </GardenDialog>}
  </div>
}
