import type { GameId, ToolId } from '../data/playground'

const toolMarks: Record<ToolId, string> = {
  breathe: 'M7 22h17c8 0 7-11 0-11-3 0-5 2-5 5M4 30h33c8 0 9 10 1 10-4 0-5-3-5-5M9 37h13',
  rest: 'M12 8v21h23v12M12 29v12m0-18h26v6H12m5-12h13',
  draw: 'M11 36l4-12L35 5l9 9-20 19-13 3Zm7-12 7 7m9-24 8 9M8 43h35',
  speak: 'M7 10h35v24H22l-10 7v-7H7Z M14 19h21m-21 7h14',
  adult: 'M20 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm-13 23v-9q0-9 13-9 5 0 9 3m3 15 5-5 8 6m-8-6V22m0 8 7-4',
  leave: 'M10 6h22v35H10Zm9 16h1m6 2h18m-7-7 7 7-7 7',
  water: 'M12 11h26l-4 30H16Zm4 12q7-5 19 0m-9-13q-7-7 1-10',
  ask: 'M9 10h31v24H25l-10 7v-7H9Zm11 8q0-4 5-4 8 1 3 7-4 2-4 5m0 3h1',
  list: 'M11 8h26v33H11ZM18 16l2 2 4-5m-6 13 2 2 4-5m-6 13 2 2 4-5m5-16h4m-4 10h4m-4 10h4',
  pause: 'M13 8q6-3 9 9l-3 16q-10 3-11-6l5-19Zm24 0q-6-3-9 9l3 16q10 3 11-6L37 8ZM8 42h34',
}

export function ToolIllustration({ id }: { id: ToolId }) {
  return <svg className="tool-illustration" viewBox="0 0 50 50" aria-hidden="true">
    <path d="M7 15Q14 4 32 5q15 0 15 17 0 21-23 23Q3 45 4 26Z" fill="#e5ebd2" />
    <path d={toolMarks[id]} fill="none" stroke="#486452" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" transform="translate(2 4) scale(.9)" />
  </svg>
}

export function GameBadge({ id }: { id: GameId }) {
  return <svg className="game-badge-art" viewBox="0 0 60 60" aria-hidden="true">
    <path d="m17 35-6 23 12-4 7 4 5-19m6-4 8 23-13-4-7 4" fill={id === 'emotion-detective' ? '#bea9cc' : '#e1ab90'} />
    <circle cx="30" cy="25" r="22" fill={id === 'expression-match' ? '#f1d992' : id === 'emotion-detective' ? '#d6c7e1' : '#d5dfb2'} stroke="#9b835f" strokeWidth="1.6" />
    <g stroke="#526451" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {id === 'expression-match' ? <><rect x="15" y="16" width="16" height="22" rx="2" transform="rotate(-12 15 16)" /><rect x="26" y="13" width="16" height="22" rx="2" transform="rotate(12 26 13)" /><path d="M30 25l3 3 5-7" /></>
        : id === 'emotion-detective' ? <><circle cx="27" cy="23" r="9" /><path d="m33 30 10 9m-20-16 4-4m0 8 4-4" /></>
          : <><rect x="16" y="22" width="28" height="15" rx="3" /><path d="M24 21v-5h12v5m-19 7h26m-17 1h8v4h-8Z" /></>}
    </g>
  </svg>
}
