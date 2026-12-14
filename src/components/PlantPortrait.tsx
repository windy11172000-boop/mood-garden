import type { PlantId } from '../types/materials'
import type { PlantProgress } from '../types/progress'

type Flower = readonly [number, number, number, string, number, number]
function petals([x, y, scale, color, count, length]: Flower, index: number) {
  return <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
    {Array.from({ length: count }, (_, petal) => <ellipse key={petal} cx="0" cy={-length * .66}
      rx={count > 10 ? length * .26 : length * .48} ry={length} transform={`rotate(${petal * 360 / count})`}
      fill={color} stroke="#654a3a" strokeWidth=".65" />)}
    <circle r={count >= 10 ? length * .62 : 3} fill={count === 13 ? '#78523f' : '#e9bf60'} stroke="#826344" strokeWidth=".7" />
  </g>
}

const blossoms: Partial<Record<PlantId, readonly Flower[]>> = {
  sunflower: [[50, 31, 1.1, '#f3cb55', 13, 13]],
  'forget-me-not': [[34, 37, .62, '#91bad8', 5, 9], [48, 25, .7, '#a7c8e4', 5, 9], [64, 40, .68, '#7ba4d3', 5, 9], [58, 54, .48, '#afcce7', 5, 9]],
  daisy: [[43, 32, 1, '#fff9e4', 14, 11], [68, 53, .55, '#fff9e4', 14, 11]],
  calendula: [[52, 33, 1, '#ed9b48', 15, 12], [52, 33, .7, '#ffc469', 12, 11]],
  cosmos: [[57, 29, .96, '#e5a6bb', 8, 13], [29, 46, .54, '#f2c1d0', 8, 13]],
  pansy: [[49, 33, 1, '#a697cc', 5, 15], [49, 36, .49, '#695780', 3, 13]],
  hydrangea: [[33, 35, .68, '#a39ec8', 4, 11], [50, 24, .75, '#93adc9', 4, 11], [67, 35, .75, '#aab5dc', 4, 11], [51, 43, .82, '#afa4cd', 4, 11], [38, 50, .48, '#c4bfdc', 4, 11]],
  chamomile: [[29, 49, .62, '#fffbdf', 12, 9], [51, 30, .68, '#fff9dd', 12, 9], [73, 45, .62, '#fffcdf', 12, 9]],
  camellia: [[55, 32, 1, '#d67c85', 7, 13], [55, 32, .71, '#e99a9e', 8, 12], [55, 32, .39, '#f5b9b0', 6, 11]],
  violet: [[43, 51, .58, '#9176b0', 4, 10], [57, 41, .6, '#9e85b9', 4, 10], [49, 30, .52, '#ad94c8', 4, 10], [56, 19, .43, '#b5a0cc', 4, 10]],
  poppy: [[51, 30, 1, '#df816e', 4, 15]],
  jasmine: [[30, 46, .65, '#fff9da', 6, 10], [46, 34, .77, '#fffbe5', 6, 10], [66, 30, .7, '#fff9db', 6, 10]],
}

const leaf = 'M0 0Q-20-6-23-21Q-5-21 0 0Z'
const cups = {
  tulip: 'M29 25Q31 48 47 51Q66 51 72 24L58 31 51 17 42 31Z',
  lotus: 'M16 50Q35 60 50 66Q75 63 84 46Q66 49 64 47Q67 34 59 28L50 14 42 30Q34 26 36 45Z',
  'water-lily': 'M22 53L34 50 29 35 44 43 50 25 58 43 72 35 67 50 80 54Q51 77 22 53Z',
}
const cupColors = { tulip: '#d98077', lotus: '#e9a3a6', 'water-lily': '#f3d8dc' }

export function PlantPortrait({ id, stage }: { id: PlantId; stage: PlantProgress['stage'] }) {
  const bloom = stage === 'bloomed'
  const flowers = blossoms[id]
  const cup = id === 'tulip' || id === 'lotus' || id === 'water-lily' ? id : null
  return <svg className="plant-portrait" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="89" rx="31" ry="6" fill="#826d4a" opacity=".17" />
    {stage === 'seed' || stage === 'planted' ? <g transform="rotate(-25 50 77)">
      <ellipse cx="50" cy="77" rx="10" ry="6" fill="#a47754" stroke="#765637" />
      <path d="M44 77h12" stroke="#e6c496" />
    </g> : <>
      {id !== 'echeveria' && <g stroke="#526945" strokeWidth="2.4" fill="none" strokeLinecap="round">
        {flowers && bloom ? flowers.map(([x, y], i) => <path key={i} d={`M50 88 Q${x + 2} 66 ${x} ${y}`} />)
          : <path d={stage === 'sprout' || stage === 'growing' ? 'M50 89Q47 79 51 68' : 'M50 89Q45 61 52 37'} />}
      </g>}
      {id !== 'echeveria' && <g fill="#819b67" stroke="#526945" strokeWidth="1">
        <path d={leaf} transform={`translate(50 82) scale(${stage === 'sprout' ? .58 : 1})`} />
        <path d={leaf} transform={`translate(50 78) scale(-${stage === 'sprout' ? .64 : .82} ${stage === 'sprout' ? .64 : .86})`} />
        {(stage === 'seedling' || bloom) && <path d={leaf} transform="translate(50 65) scale(.58)" />}
      </g>}
      {bloom && flowers?.map(petals)}
      {bloom && cup && <g stroke="#9c6967" strokeWidth="1.1">
        {cup !== 'tulip' && <path d="M15 77Q31 61 69 72Q85 77 75 84H17Z" fill="#89a37a" stroke="#6e8b60" />}
        <path d={cups[cup]} fill={cupColors[cup]} />
        <path d="M43 47Q49 54 51 55Q56 48 59 42" fill="none" />
      </g>}
      {bloom && id === 'iris' && <g fill="#a98ec7" stroke="#746595">
        <path d="M50 52C32 53 19 43 29 30Q36 28 44 39Q33 19 47 13Q56 14 54 35Q63 16 73 26Q76 41 61 44Q76 40 78 47Q72 60 50 52Z" />
        <path d="M47 44l8-7 3 9Z" fill="#e8c46b" />
      </g>}
      {bloom && id === 'orchid' && <g fill="#e8b0cb" stroke="#9b708c">
        <path d="M50 88Q22 48 37 24Q46 13 74 22" fill="none" stroke="#526945" strokeWidth="2" />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${42 + i * 15} ${34 - (i % 2) * 10})`}>
          <path d="M0 0Q-17-13-10-19Q-4-20 0-9Q5-24 12-17Q17-9 2 0Q10 8 0 13Q-9 8 0 0Z" />
          <circle r="3" fill="#ad6179" />
        </g>)}
      </g>}
      {bloom && (id === 'lavender' || id === 'hyacinth' || id === 'rosemary') && <g>
        {[-12, 0, 13].map((offset, branch) => <g key={offset} transform={`translate(${offset} ${branch % 2 * 10}) rotate(${offset / 2} 50 78)`}>
          <path d="M50 81V29" stroke="#65784e" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(50 ${29 + i * 7})`}>
            {id === 'rosemary'
              ? <path d="M0 2L-11-5Q-6 2 0 3L10-6Q8 2 0 3Z" fill="#557d63" />
              : id === 'lavender' ? <ellipse rx={2.4 + i / 2} ry="4" fill="#a28abb" transform="rotate(24)" />
                : <path d="M0-4q-6 0-5 7l3 2 2-2 2 2 3-2Q6-4 0-4Z" fill="#98a5cd" />}
          </g>)}
        </g>)}
      </g>}
      {bloom && id === 'lily-of-the-valley' && <g stroke="#849078">
        <path d="M50 85Q34 35 44 26Q59 17 79 35" fill="none" stroke="#637a59" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => <path key={i} d="M0-8Q-6-7-6-1L-8 4Q0 8 8 4L6-1Q6-7 0-8Z"
          fill="#fff9e6" transform={`translate(${44 + i * 11} ${36 + (i - 1) ** 2 * 3}) scale(${.85 - i * .09})`} />)}
      </g>}
      {bloom && id === 'dandelion' && <g stroke="#909376" fill="#fff7dd">
        <circle cx="52" cy="33" r="19" opacity=".55" />
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 52 33)`}>
          <path d="M52 34V15m-3 0h6" /><circle cx="52" cy="14" r="1.8" />
        </g>)}
      </g>}
      {bloom && id === 'oxalis' && <g fill="#83a973" stroke="#637b59">
        <path d="M50 88Q49 48 48 40" fill="none" strokeWidth="2" />
        {[0, 120, 240].map((angle) => <path key={angle} d="M49 43Q28 28 36 23Q43 19 49 27Q55 19 62 23Q70 28 49 43Z" transform={`rotate(${angle} 49 43)`} />)}
        <circle cx="70" cy="51" r="4" fill="#ead170" />
      </g>}
      {id === 'echeveria' && <g stroke="#637e69" fill="#a0b9a0"
        transform={stage === 'sprout' || stage === 'growing' ? 'translate(28 49) scale(.44)' : 'translate(0 14)'} >
        {Array.from({ length: bloom ? 10 : 5 }, (_, i) => <path key={i} d="M50 66Q27 54 49 31Q72 53 50 66Z"
          transform={`rotate(${i * (bloom ? 36 : 72)} 50 66)`} fill={i % 2 ? '#9cb99e' : '#b5c8a9'} />)}
        <circle cx="50" cy="66" r="7" fill="#c5d0ad" />
      </g>}
    </>}
  </svg>
}
