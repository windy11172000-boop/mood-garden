import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  brushWidths, drawingColors, drawingHeight, drawingPointLimit, drawingStrokeLimit, drawingWidth,
  type DrawingPoint, type DrawingStroke,
} from '../types/journal'

const paletteLabels = ['森林綠', '嫩葉綠', '花瓣粉', '暮紫', '天空藍', '暖黃', '木棕']

function paint(canvas: HTMLCanvasElement, strokes: readonly DrawingStroke[]) {
  const context = canvas.getContext('2d')
  if (!context) return
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  for (const { color, points, width } of strokes) {
    const [[x, y], ...remaining] = points
    context.globalCompositeOperation = color === 'erase' ? 'destination-out' : 'source-over'
    context.strokeStyle = color === 'erase' ? '#000' : color
    context.lineWidth = color === 'erase' ? width * 2 : width
    context.beginPath()
    context.moveTo(x, y)
    if (!remaining.length) context.lineTo(x + .1, y)
    else for (const [nextX, nextY] of remaining) context.lineTo(nextX, nextY)
    context.stroke()
  }
  context.globalCompositeOperation = 'source-over'
}

export function DrawingPreview({ strokes }: { strokes: readonly DrawingStroke[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => { if (canvas.current) paint(canvas.current, strokes) }, [strokes])
  return <canvas ref={canvas} width={drawingWidth} height={drawingHeight} className="drawing-canvas drawing-preview" role="img" aria-label="這筆日記的塗鴉" />
}

export function MoodDrawing({ strokes, change, close }: {
  strokes: readonly DrawingStroke[]; change: (strokes: readonly DrawingStroke[]) => void; close: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useRef<{ pointer: number; color: DrawingStroke['color']; width: DrawingStroke['width']; points: DrawingPoint[] } | null>(null)
  const [color, setColor] = useState<DrawingStroke['color']>(drawingColors[0])
  const [width, setWidth] = useState<DrawingStroke['width']>(brushWidths[1])
  const [history, setHistory] = useState<readonly (readonly DrawingStroke[])[]>([])
  const [limit, setLimit] = useState(false)
  const total = strokes.reduce((sum, item) => sum + item.points.length, 0)
  useEffect(() => { if (canvas.current) paint(canvas.current, strokes) }, [strokes])

  function point(event: PointerEvent<HTMLCanvasElement>): DrawingPoint {
    const bounds = event.currentTarget.getBoundingClientRect()
    return [
      Math.max(0, Math.min(drawingWidth, Math.round((event.clientX - bounds.left) / bounds.width * drawingWidth))),
      Math.max(0, Math.min(drawingHeight, Math.round((event.clientY - bounds.top) / bounds.height * drawingHeight))),
    ]
  }

  function apply(value: readonly DrawingStroke[]) {
    setHistory((stack) => [...stack.slice(-11), strokes])
    setLimit(false)
    change(value)
  }

  function stop(event: PointerEvent<HTMLCanvasElement>, commit: boolean) {
    const stroke = active.current
    if (!stroke || stroke.pointer !== event.pointerId) return
    active.current = null
    if (commit) apply([...strokes, { color: stroke.color, width: stroke.width, points: stroke.points }])
    else paint(event.currentTarget, strokes)
  }

  return <div className="drawing-editor">
    <div className="drawing-tools" role="group" aria-label="塗鴉工具">
      {drawingColors.map((ink, index) => <button key={ink} type="button" className="paint-swatch"
        aria-label={paletteLabels[index]} aria-pressed={color === ink} onClick={() => setColor(ink)}>
        <span style={{ backgroundColor: ink }} />
      </button>)}
      <button type="button" aria-pressed={color === 'erase'} onClick={() => setColor('erase')}>橡皮擦</button>
      <label>筆刷 <select value={width} onChange={(event) => setWidth(brushWidths.find((item) => item === Number(event.target.value)) ?? 7)}>
        <option value={3}>細</option><option value={7}>中</option><option value={13}>粗</option>
      </select></label>
    </div>
    <canvas className="drawing-canvas" ref={canvas} width={drawingWidth} height={drawingHeight} aria-label="心情塗鴉畫布"
      onPointerDown={(event) => {
        if (active.current || event.button !== 0) return
        if (total >= drawingPointLimit || strokes.length >= drawingStrokeLimit) { setLimit(true); return }
        const stroke = { pointer: event.pointerId, color, width, points: [point(event)] }
        active.current = stroke
        event.currentTarget.setPointerCapture(event.pointerId)
        paint(event.currentTarget, [...strokes, stroke])
      }}
      onPointerMove={(event) => {
        const stroke = active.current
        if (!stroke || stroke.pointer !== event.pointerId) return
        if (total + stroke.points.length >= drawingPointLimit) { setLimit(true); return }
        const next = point(event)
        const last = stroke.points.at(-1)!
        if (Math.abs(next[0] - last[0]) + Math.abs(next[1] - last[1]) < 2) return
        stroke.points.push(next)
        paint(event.currentTarget, [...strokes, stroke])
      }}
      onPointerUp={(event) => stop(event, true)}
      onPointerCancel={(event) => stop(event, false)}
      onLostPointerCapture={(event) => stop(event, false)} />
    <p className="small" role="status">{limit || total >= drawingPointLimit || strokes.length >= drawingStrokeLimit
      ? '這張畫布已接近上限。你可以復原、清除，或先保留這幅畫。' : '用手指或滑鼠畫畫，塗鴉會隨這筆日記一起保存。'}</p>
    <div className="actions">
      <button type="button" disabled={!history.length && !strokes.length} onClick={() => {
        change(history.at(-1) ?? strokes.slice(0, -1)); setHistory(history.slice(0, -1)); setLimit(false)
      }}>復原</button>
      <button type="button" disabled={!strokes.length} onClick={() => apply([])}>清除畫布</button>
      <button type="button" className="primary" onClick={close}>完成塗鴉</button>
    </div>
  </div>
}
