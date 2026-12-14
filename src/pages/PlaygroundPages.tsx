import { useCallback, useEffect, useRef, useState } from 'react'
import { PageTitle } from '../components/GardenUi'
import { MoodStickers } from '../components/MoodStickers'
import { GameAnimal, StoryScene } from '../components/StoryScene'
import { GameBadge, ToolIllustration } from '../components/PlaygroundIllustrations'
import { emotions } from '../data/emotions'
import { plantCatalog } from '../data/exploration'
import { detectiveCases, games, toolCases, toolboxFeedback, tools, type GameId, type ToolId } from '../data/playground'
import { concealCards, flipCard, isMemoryComplete, pairCounts, startMemoryRound, type PairCount } from '../features/memoryGame'
import type { GardenProgressV3 } from '../types/progress'
import type { EmotionId } from '../types/materials'

type Result = 'seed' | 'reserve' | 'recorded'
type Game = typeof games[number]
type FinishGame = (id: GameId) => Result
const roles = ['rabbit', 'bear', 'fox', 'cat'] as const
const back = { to: 'play', label: '回情緒遊樂園' }

export function Playground({ state }: { state: GardenProgressV3 }) {
  return <>
    <PageTitle title="情緒遊樂園" description="跟小芽、阿栗、小橘、米米一起玩。想停下來休息，隨時都可以。" />
    <div className="play-map">
      {games.map((game) => <section className={`play-stop stop-${game.id}`} key={game.id}>
        <StoryScene art={game.art} />
        <div><p className="play-place">{game.place}</p><h2>{game.name}</h2>
          <p>{game.description}</p><a className="button primary" href={`#/play/${game.id}`}>開始{game.name}</a>
          <p className="play-record">{state.games[game.id] ? '探索已完成，可以再玩' : '還沒探索'}</p>
        </div>
      </section>)}
    </div>
  </>
}

export function GameDetail({ game, finish }: { game: Game; finish: FinishGame }) {
  return <>
    <PageTitle title={game.name} description={game.description} back={back} />
    {game.id === 'expression-match' ? <MemoryGame game={game} finish={finish} />
      : game.id === 'emotion-detective' ? <DetectiveGame game={game} finish={finish} />
        : <ToolboxGame game={game} finish={finish} />}
  </>
}

function GameFinish({ game, result }: { game: Game; result: Result }) {
  const name = plantCatalog.find(({ id }) => id === game.seed)?.name
  return <section className="game-finish" role="status">
    <GameBadge id={game.id} />
    <div><h2>完成探索</h2><p>{result === 'seed' ? `獲得${name}種子與「${game.badge}」徽章。`
      : result === 'reserve' ? `獲得「${game.badge}」徽章。你已收藏${name}，這顆種子放入備用種子袋，可在花園換露水。`
        : '這次的練習完成了，首次探索獎勵已領取。'}</p>
      <a className="button" href="#/progress">看看探索手帳</a>
    </div>
  </section>
}

function MemoryGame({ game, finish }: { game: Game; finish: FinishGame }) {
  const [difficulty, setDifficulty] = useState<PairCount>(3)
  const [round, setRound] = useState<ReturnType<typeof startMemoryRound>>()
  const current = useRef(round)
  const [result, setResult] = useState<Result>()
  const [notice, setNotice] = useState('')
  const [roundNumber, setRoundNumber] = useState(0)

  const sync = useCallback((next: NonNullable<typeof round>) => {
    current.current = next
    setRound(next)
  }, [])

  function start(count: PairCount) {
    setRoundNumber((index) => index + 1)
    setResult(undefined)
    setNotice('先翻一張牌。')
    sync(startMemoryRound(count))
  }

  useEffect(() => {
    if (!round || round.open.length !== 2) return
    const timer = window.setTimeout(() => {
      if (current.current === round) {
        sync(concealCards(round))
        setNotice('牌蓋回去了，再試一組。')
      }
    }, 1050)
    return () => window.clearTimeout(timer)
  }, [round, sync])

  function flip(id: string) {
    const previous = current.current
    if (!previous) return
    const next = flipCard(previous, id)
    if (previous === next) return
    sync(next)
    if (isMemoryComplete(next)) {
      setNotice('所有表情與心情名稱都配成一組了。')
      setResult(finish(game.id))
    } else if (next.open.length === 2) setNotice('這兩張還沒配在一起，看看它們再試。')
    else if (next.matched.length > previous.matched.length) setNotice('找到一組了，繼續翻翻看。')
    else setNotice('再翻一張，找找它的搭檔。')
  }

  return <section className="game-paper memory-table">
    <div className="memory-tools">
      <label>選擇難度 <select value={difficulty} onChange={(event) => {
        const count = pairCounts.find((value) => value === Number(event.target.value)) ?? 3
        setDifficulty(count)
        if (current.current) start(count)
      }}><option value={3}>簡單 · 3 組</option><option value={4}>普通 · 4 組</option><option value={6}>進階 · 6 組</option></select></label>
      <button className="primary" onClick={() => start(difficulty)}>{round ? '重新洗牌' : '開始翻牌'}</button>
    </div>
    {!round && <div className="memory-intro"><StoryScene art={game.art} /><p>翻一張表情牌，再找相同心情的字卡。每次開始都會洗牌。</p></div>}
    {round && <>
      <p className="memory-note" role="status">{notice} 已配對 {round.matched.length / 2}／{round.cards.length / 2} 組。</p>
      <div className={`memory-grid memory-size-${difficulty}`} key={roundNumber}>
        {round.cards.map((card, index) => {
          const matched = round.matched.includes(card.id)
          const visible = matched || round.open.includes(card.id)
          const label = emotions.find(({ id }) => id === card.mood)?.name
          return <button type="button" className={`memory-card ${visible ? 'is-open' : ''} ${matched ? 'is-matched' : ''}`}
            key={card.id} data-card-position={index} aria-disabled={matched || round.open.length === 2 || round.open.includes(card.id)}
            aria-label={visible ? `第 ${index + 1} 張，${label}${card.face ? '表情' : '字卡'}${matched ? '，已配對' : ''}` : `翻開第 ${index + 1} 張`}
            onClick={() => flip(card.id)}>
            <span className="memory-back" aria-hidden="true">
              <svg viewBox="0 0 72 92">
                <path d="M36 75q-7-27 3-55m-4 40Q15 56 16 42q14 1 19 18Zm1-10q18-5 22-21-17 3-22 21Zm1-11Q20 34 23 22q12 4 14 17Z" fill="#c3d6ac" stroke="#eef0cb" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M39 23q-15-3-8-11l7 3q6-11 12-4 3 6-11 12Z" fill="#f0cf91" />
                <path d="M16 68h6m-3-3v6m32-13h6m-3-3v6" stroke="#f0cf91" strokeLinecap="round" />
              </svg>
            </span>
            {visible && <span className="memory-front" aria-hidden="true">{card.face
              ? <GameAnimal id={roles[(index + roundNumber) % roles.length]} mood={card.mood} />
              : <strong>{label}</strong>}</span>}
          </button>
        })}
      </div>
    </>}
    {result && round && <>
      <GameFinish game={game} result={result} />
      <h3>再看一次這些心情</h3>
      <ul className="memory-review">{emotions.filter(({ id }) => round.cards.some((card) => card.mood === id))
        .map(({ id, name, definition }) => <li key={id}><strong>{name}</strong> {definition}</li>)}</ul>
      <p>同一種表情可能出現在不同心情裡。玩牌時用來認識心情，生活中可以先問一問。</p>
    </>}
  </section>
}

const clueLabels = ['看看角色', '看看附近', '聽聽他說的話'] as const

function DetectiveGame({ game, finish }: { game: Game; finish: FinishGame }) {
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [opened, setOpened] = useState<readonly number[]>([])
  const [active, setActive] = useState<number>()
  const [moods, setMoods] = useState<readonly EmotionId[]>([])
  const [reason, setReason] = useState<number>()
  const [result, setResult] = useState<Result>()
  const scenario = detectiveCases[index]

  function openClue(clue: number) {
    setActive(clue)
    setOpened((items) => items.includes(clue) ? items : [...items, clue])
  }

  function another() {
    setIndex((value) => (value + 1) % detectiveCases.length)
    setOpened([])
    setActive(undefined)
    setMoods([])
    setReason(undefined)
    setResult(undefined)
  }

  if (!started) return <section className="game-paper game-intro"><StoryScene art={game.art} />
    <div><p>用場景裡的線索，或下方文字按鈕，觀察角色的動作、周圍和說的話。找齊三個線索，再說說你的猜想。</p>
      <button className="primary" onClick={() => setStarted(true)}>開始找線索</button></div>
  </section>

  return <section className="game-paper detective-case">
    <p className="game-index">情境 {index + 1}／{detectiveCases.length}</p>
    <h2>{scenario.title}</h2><p>{scenario.scene}</p>
    <div className="detective-spread">
      <div className="detective-scene" key={index}>
        <StoryScene art={scenario.art} />
        {clueLabels.map((label, clue) => <button className={`clue-pin pin-${clue}`} key={label}
          aria-label={`場景線索 ${clue + 1}：${label}`} aria-pressed={opened.includes(clue)}
          onClick={() => openClue(clue)}>
          <span className="lens" aria-hidden="true" />{clue + 1}
        </button>)}
      </div>
      <div className="clue-notebook">
        <h3>線索手帳 <span>{opened.length}／3</span></h3>
        <ul>{clueLabels.map((label, clue) => <li key={label}>
          <button aria-pressed={active === clue} onClick={() => openClue(clue)}>{label}{opened.includes(clue) ? '（已收藏）' : ''}</button>
          {opened.includes(clue) && <p className={active === clue ? 'current-clue' : undefined}>{scenario.clues[clue]}</p>}
        </li>)}</ul>
        <p role="status" className="clue-announcement">{active === undefined ? '選一個線索來觀察。' : scenario.clues[active]}</p>
      </div>
    </div>
    {opened.length === 3 && <section className="detective-answer">
      {!result && <>
        <h3>角色可能有什麼感受？</h3><p>可以選不只一種。再挑一個讓你這樣想的線索。</p>
        <MoodStickers selected={moods} change={setMoods} />
        <div className="actions detective-reasons">{scenario.clues.map((text, clue) =>
          <button key={text} aria-pressed={reason === clue} onClick={() => setReason(clue)}>{text}</button>)}</div>
        <button className="primary" disabled={!moods.length || reason === undefined} onClick={() => setResult(finish(game.id))}>完成這次觀察</button>
      </>}
      {result && <>
        <div className="feedback">
          {reason !== undefined && <p>你選的線索：{scenario.clues[reason]}</p>}
          <p>{moods.some((mood) => scenario.plausible.includes(mood))
          ? '你找到了一種可能的解讀。同一個線索還可能有其他解釋。'
          : '你的猜想值得聽聽。這些線索還不足以確認角色的心情，可以問問對方。'}</p>
          <p>我可以問：「{scenario.ask}」</p>
        </div>
        <GameFinish game={game} result={result} />
      </>}
    </section>}
    <button type="button" onClick={another}>換一個情境</button>
  </section>
}

function ToolboxGame({ game, finish }: { game: Game; finish: FinishGame }) {
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [chosen, setChosen] = useState<ToolId>()
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<Result>()
  const [over, setOver] = useState(false)
  const scenario = toolCases[index]

  function place(id: ToolId) {
    if (result) return
    setChosen(id)
    const feedback = toolboxFeedback(scenario, id)
    setMessage(feedback.text)
    if (feedback.suitable) setResult(finish(game.id))
  }

  function another() {
    setIndex((value) => (value + 1) % toolCases.length)
    setChosen(undefined)
    setMessage('')
    setResult(undefined)
    setOver(false)
  }

  if (!started) return <section className="game-paper game-intro"><StoryScene art={game.art} />
    <div><p>可以拖一件工具到工具箱，也可以先選工具，再按「把選好的工具放進去」。每個情境有不只一種做法。</p>
      <button className="primary" onClick={() => setStarted(true)}>開始挑工具</button></div>
  </section>

  return <section className="game-paper toolbox-case">
    <p className="game-index">情境 {index + 1}／{toolCases.length}</p>
    <h2>{scenario.title}</h2><p>{scenario.scene}</p>
    <div className="toolbox-spread">
      <StoryScene art={scenario.art} />
      <div className={`toolbox-drop ${over ? 'drag-over' : ''}`} onDragOver={(event) => {
        if (result) return
        event.preventDefault(); setOver(true)
      }} onDragLeave={(event) => {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
        setOver(false)
      }} onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        const tool = tools.find(({ id }) => id === event.dataTransfer.getData('text/plain'))
        if (tool) place(tool.id)
      }}>
        <svg className="toolbox-chest" viewBox="0 0 240 112" aria-hidden="true" stroke="#614b34" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M97 24v-9q0-10 10-10h26q10 0 10 10v9h-9v-9h-28v9z" fill="#80986e" />
          <path d="M32 25q87-16 176 0l13 34H19z" fill="#afbf90" />
          <path d="M42 32q76-11 155 0l5 14H36z" fill="#dae2ae" />
          <path d="M17 60l17-10h174l15 10-19 27H37z" fill="#794f39" />
          <path d="M27 64h187l-8 37q-1 6-8 6H43q-7 0-8-6z" fill="#c69362" />
          <path d="M41 74h160m-157 18h150m-147 9h143" fill="none" stroke="#a47651" opacity=".7" />
          <path d="M109 64h22v19h-22z" fill="#f0c57d" /><circle cx="120" cy="74" r="2" fill="#614b34" />
        </svg>
        <h3>把工具放進工具箱</h3>
        <p>{chosen ? tools.find(({ id }) => id === chosen)?.hint : '可拖到這裡，或用下方按鈕放入。'}</p>
        {!result && <button className="primary" disabled={!chosen} onClick={() => { if (chosen) place(chosen) }}>把選好的工具放進去</button>}
        {message && <p className="feedback" role="status">{message}</p>}
      </div>
    </div>
    {!result && <div className="tool-rack" aria-label="可以選擇的工具">
      {tools.map((tool) => <button key={tool.id} type="button" draggable aria-pressed={chosen === tool.id}
        onDragStart={(event) => { event.dataTransfer.setData('text/plain', tool.id); event.dataTransfer.effectAllowed = 'copy'; setChosen(tool.id); setMessage('') }}
        onDragEnd={() => setOver(false)}
        onClick={() => { setChosen(tool.id); setMessage('') }}>
        <ToolIllustration id={tool.id} /><span>{tool.name}</span>
      </button>)}
    </div>}
    {result && <GameFinish game={game} result={result} />}
    <button type="button" onClick={another}>換一個情境</button>
  </section>
}
