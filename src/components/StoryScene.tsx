import type { ReactNode } from 'react'
import { castNames, type CastId, type PictureBook, type Setting } from '../data/pictureBooks'
import type { EmotionId } from '../types/materials'

const palette: Record<CastId, readonly [string, string]> = {
  rabbit: ['#fff2dc', '#b47c82'], bear: ['#bd916b', '#546d55'],
  fox: ['#d99069', '#876d99'], cat: ['#d6a67e', '#5d8291'],
}

const expression: Record<EmotionId, string> = {
  happy: 'M-20-67q4-7 9 0m21 0q4-7 9 0m-24 10q6 10 14 0Z',
  sad: 'M-20-71l9 3m21 0 9-3M-5-52q6-7 13 0m13-12q-5 5-1 7 5 0 1-7',
  angry: 'M-21-74l11 7m19 0 11-7m-22 21q6-6 13 0',
  afraid: 'M-19-69h2m33 0h2M0-59a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z',
  calm: 'M-20-69q4 5 9 0m21 0q4 5 9 0m-23 13q6 6 11 0',
  nervous: 'M-20-72l8 4m22 0 8-4m-24 17q3-5 7-1t8-1',
}

function Animal({ id, x, y, pose, worried, mood, scale = 1 }: {
  id: CastId; x: number; y: number; pose: 'sit' | 'talk' | 'stand'; worried: boolean; mood?: EmotionId; scale?: number
}) {
  const [fur, shirt] = palette[id]
  const ears = id === 'rabbit' ? <><ellipse cx="-19" cy="-107" rx="12" ry="27" transform="rotate(-11 -19 -107)" /><ellipse cx="16" cy="-110" rx="12" ry="29" transform="rotate(13 16 -110)" /></>
    : id === 'bear' ? <><circle cx="-34" cy="-91" r="15" /><circle cx="32" cy="-91" r="15" /></>
      : <><path d="M-43-67-45-109-13-86M18-85 45-108 43-63Z" /><path d="M-38-84l-1-14 15 13M27-86l12-11-2 15" fill="#e9b0a1" /></>
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#654f43" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy="9" rx="55" ry="9" fill="#776047" opacity=".16" stroke="none" />
    {id === 'fox' && <path d="M25-12q42-47 66-19Q89-3 34 4Z" fill={fur} />}
    {id === 'cat' && <path d="M29 0q48 6 37-24" stroke={fur} strokeWidth="12" fill="none" />}
    <path d={pose === 'sit' ? 'M-22-5q-30 4-26 11h40m14-11q34-1 40 11H9' : 'M-18-13l-4 22h17l6-21m12-1 4 22h17l-6-23'} fill={fur} />
    <path d="M-28-39Q0-58 27-38L36-6Q4 4-35-6Z" fill={shirt} />
    <path d={pose === 'talk' ? 'M-24-35l-18 20m66-20 25-15 7-13' : 'M-23-36l-18 19m65-19 16 20'} stroke={fur} strokeWidth="11" fill="none" />
    <g fill={fur}>{ears}<path d="M-44-68Q-45-96 0-97Q43-97 46-68Q48-43 2-42Q-42-42-44-68Z" /></g>
    {id === 'fox' && <path d="M-42-66Q-14-65 1-52Q16-73 44-66Q41-44 1-43Q-37-44-42-66Z" fill="#fff0d5" stroke="none" />}
    {id === 'cat' && <path d="M-33-66h-12m13 6-15 2m76-8h14m-15 5 15 3" strokeWidth="1.4" />}
    {id === 'bear' && <ellipse cx="0" cy="-58" rx="19" ry="11" fill="#edd0a7" stroke="none" />}
    <path d={mood ? expression[mood] : worried ? 'M-19-68q4-3 8-1m21-1q4-2 8 2M-5-53q5-6 10 0' : 'M-18-68h1m32 0h1M-6-55q6 7 13 0'} fill="none" />
    <circle cx="0" cy="-62" r="2.2" fill="#654f43" />
    <ellipse cx="-25" cy="-59" rx="5" ry="3" fill="#e8a59c" stroke="none" opacity=".7" />
    <ellipse cx="26" cy="-59" rx="5" ry="3" fill="#e8a59c" stroke="none" opacity=".7" />
  </g>
}

export function GameAnimal({ id, mood }: { id: CastId; mood: EmotionId }) {
  return <svg className="game-animal" viewBox="0 0 120 130" aria-hidden="true">
    <circle cx="60" cy="72" r="48" fill="#fff2cb" />
    <Animal id={id} mood={mood} x={58} y={142} pose="stand" worried={false} />
  </svg>
}

const settings: Record<Setting, ReactNode> = {
  classroom: <><path d="M0 187h720v173H0Z" fill="#e7cdaf" /><rect x="63" y="32" width="185" height="111" rx="7" fill="#5e7c63" stroke="#9f7451" strokeWidth="7" /><path d="M82 77h96m-95 16h135m-136 15h100" stroke="#d9e3c9" strokeWidth="3" opacity=".6" /><rect x="449" y="35" width="183" height="114" fill="#c6dce0" stroke="#f9ecd1" strokeWidth="9" /><path d="M540 35v115m-91-57h183" stroke="#f9ecd1" strokeWidth="6" /><path d="M77 220h130l-15 22H61Zm442-3h131l16 22H535Z" fill="#b88861" /></>,
  playground: <><path d="M0 187q115-100 230-32t260 0 230-6v211H0Z" fill="#b5ca95" /><circle cx="555" cy="71" r="39" fill="#efd99f" /><path d="M0 226Q192 184 335 214t385-8v52Q547 280 355 268T0 284Z" fill="#e9cda0" /><path d="M59 205v-74m24 74v-93m28 92v-70m-62 18 72-4m-72 23 72-4M570 204v-72m25 72v-90m26 90v-72m-62 21 72-4" stroke="#a78964" strokeWidth="6" /><g fill="#fff2d4"><circle cx="133" cy="289" r="4"/><circle cx="600" cy="283" r="5"/><circle cx="91" cy="264" r="4"/></g></>,
  library: <><path d="M0 194h720v166H0Z" fill="#dfc49f" /><g fill="#a98469"><rect x="48" y="32" width="215" height="153" rx="6"/><rect x="463" y="32" width="208" height="153" rx="6"/></g>
    {[0, 1].map((shelf) => <g key={shelf} transform={`translate(${shelf ? 410 : 0})`}>
      {[0, 1].map((row) => <g key={row}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={61 + 23 * i} y={101 + row * 67 - (27 + (i % 3) * 9)} width="17" height={27 + (i % 3) * 9} rx="2" fill={['#b4c29a', '#b8cddd', '#e5ad99', '#e6ca8a'][i % 4]} />)}<path d={`M58 ${104 + row * 67}h193`} stroke="#795f53" strokeWidth="4" /></g>)}
    </g>)}</>,
  hallway: <><path d="M0 166h720v194H0Z" fill="#e4c7a4" /><path d="M20 173h677M69 349l204-176m370 176L454 173" stroke="#b9977c" strokeWidth="3" opacity=".65" /><rect x="493" y="24" width="129" height="149" rx="4" fill="#ab8469" /><rect x="511" y="44" width="95" height="60" fill="#cddfdb" /><circle cx="594" cy="133" r="5" fill="#ead295" /><rect x="62" y="55" width="153" height="89" rx="5" fill="#d9ae80" /><path d="M78 70h43v52H78Zm61 10h59v54h-59Z" fill="#fff4dc" /><path d="M88 91h22m44 10h34" stroke="#8b9b76" strokeWidth="3" /></>,
  studio: <><path d="M0 172h720v188H0Z" fill="#e0c7a6" /><rect x="48" y="38" width="187" height="105" rx="8" fill="#d9ba95" /><path d="M69 55h51v65H69Zm75 8h57v58h-57Z" fill="#fffae6" /><path d="M81 101l13-25 12 25m54-3q6-31 22-19-6 20-22 19Z" fill="#9ba687" /><path d="M517 152l47-112 55 112m-84-69h71" fill="none" stroke="#a37b59" strokeWidth="7" /><rect x="544" y="43" width="53" height="70" fill="#fff9e4" transform="rotate(-5 570 78)" /><path d="M557 93q27-33 27-13-5 14-27 13Z" fill="#a48ab3" /></>,
}

const props: Record<string, ReactNode> = {
  '積木': <><path d="M-42 10h27v18h-27ZM-9 20h24v18H-9Z" fill="#d79778" /><path d="M11 2h25v19H11Z" fill="#d8bd6e" /><path d="M-28-8l13 15h-26Z" fill="#8cad91" /></>,
  '畫本': <><path d="m-36 12 60-14 13 31-60 15Z" fill="#e9d4a5" /><path d="M-16 28q10-22 30-18-8 17-30 18Z" fill="#82a275" /></>,
  '考卷': <><path d="m-30-2 53 4-3 39-54-4Z" fill="#faf4de" /><path d="M-20 10l28 2m-29 8 27 2m-28 8 19 2" /><path d="m12 16 8 8m0-8-8 8" stroke="#c67872" /></>,
  '海報': <><path d="M-36-36h68v68h-68Z" fill="#f8e5b1" /><path d="M-22 14Q-12-15 0 2 13-26 20 14Z" fill="#8db18a" /><circle cx="12" cy="-18" r="6" fill="#d49b69" /></>,
  '漫畫': <><path d="M-32 3q18-6 32 4 15-12 34-4v31Q16 30 0 39q-17-8-32-4Z" fill="#f3dcaf" /><path d="M0 7v30m-23-22 12 4m22-4 15-4m-15 12 15-3" /></>,
  '公園草圖': <><path d="m-48 3 87-4 5 36-87 6Z" fill="#f6eed7" /><path d="M-29 30q17-28 52-11m-40-2v12m-5-17q4-14 10 0m29 9 10-12 10 14" fill="none" stroke="#7f9b70" /></>,
  '名牌': <><path d="M-27 0h53v27h-53Z" fill="#f6de9b" /><path d="M-12 8h25m-25 9h21" /><circle cx="-21" cy="12" r="2" fill="#ac8761" /></>,
  '借來的書': <><path d="M-36 6h60v32h-60q-7-14 0-32Z" fill="#a5b78b" /><path d="M-31 12h55v20h-55" fill="#f7e8cb" /><path d="M35-1q-19 23-4 23 17-1 4-23Z" fill="#91bac7" /></>,
  '紙條': <><path d="m-36 0 55-5 12 35-57 11Z" fill="#f7e8bc" /><path d="m-30 3 32 14L20 0M-16 29l21-3" /></>,
  '溜滑梯': <><path d="M-46 34v-62h24v62m-24-43h24m-24 18h24" strokeWidth="4" fill="none" /><path d="M-22-29Q6-27 14 4q8 26 33 27l-5 11Q4 38-8 13L-22-14Z" fill="#dda185" /></>,
  '葉子畫': <><path d="m-37-6 62 3 1 42-57-1Z" fill="#fff4d7" /><path d="M-13 26Q-10-3 14 8Q-1 28-13 26Z" fill="#aa8bbd" /><path d="m-19 31 26-19" /></>,
  '雨傘': <><path d="M-39 16Q-34-16 0-16q31 0 39 32-21-8-38 0-20-8-40 0Z" fill="#af9ac9" /><path d="M0 14v22q-2 9 8 5" fill="none" /><path d="M-35-12l-5 9m60-16-4 8m26-2-5 8" stroke="#81a5ba" /></>,
}

export function StoryScene({ art, step = 0, ending, book = false }: { art: PictureBook['art']; step?: number; ending?: 'support' | 'pause' | 'safety'; book?: boolean }) {
  const final = Boolean(ending)
  const worried = ending === 'safety' || (!final && step === 0)
  const [first, second] = art.characterNames ?? art.cast.map((id) => castNames[id])
  return <svg className="book-illustration" viewBox="0 0 720 360" role="img"
    aria-label={`故事插畫，${first}、${second}與${art.prop}${final ? '，故事結局' : ''}`}>
    <rect width="720" height="360" rx="16" fill={final ? '#f7eacb' : '#f1e7ce'} />
    {settings[art.setting]}
    <path d="M166 302Q363 256 556 306Q431 342 256 330Z" fill={ending === 'safety' ? '#c6c8a0' : '#cbb798'} opacity=".63" />
    {art.setting === 'classroom' && <path d="M90 259h69v11H90zm7 11v43m53-43v43m412-62h71v11h-71zm9 11v45m53-45v45" fill="#cc9e75" stroke="#9c7557" strokeWidth="4" />}
    {art.setting === 'playground' && <path d="M57 288v-24m0 13-10-7m10 3 12-7m545 30v-26m0 17-13-8m13 4 11-9" fill="none" stroke="#789769" strokeWidth="5" />}
    {art.setting === 'hallway' && <path d="M576 280h74v23h-74zm13 23v17m49-17v17" fill="#c69d73" stroke="#94745b" strokeWidth="4" />}
    {art.setting === 'library' && <path d="M51 260h87v13H51zm10 13v39m67-39v39m448-49h65v16h-65z" fill="#b88966" stroke="#886547" strokeWidth="4" />}
    {art.setting === 'studio' && <path d="M543 270h88v13h-88zm12 13v35m64-35v35m-64-52 42-16m-35 19 43-12" fill="#cfa179" stroke="#987854" strokeWidth="4" />}
    <Animal id={art.cast[0]} x={ending === 'support' ? 255 : ending === 'pause' ? 211 : 230} y={314} scale={book ? 1.3 : 1}
      worried={worried} pose={step > 1 || final ? 'talk' : 'stand'} />
    <Animal id={art.cast[1]} x={ending === 'support' ? 445 : 480} y={308} scale={book ? 1.3 : 1}
      worried={ending === 'safety'} pose={ending === 'pause' ? 'sit' : step === 1 ? 'talk' : 'stand'} />
    <g transform={`translate(${ending === 'pause' ? 419 : 360} ${art.prop === '海報' ? 235 : 280})`}
      stroke="#765c48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{props[art.prop]}</g>
    {final && <g fill="#f8df96"><path d="M318 145l6 10-6 10-5-10Zm95 8 4 7-4 7-4-7Z" /><circle cx="365" cy="129" r="4" /></g>}
  </svg>
}
