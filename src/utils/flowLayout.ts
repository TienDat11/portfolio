import type { FlowStage } from '@/domain/types'
import { FLOW_METRICS, FLOW_MIN_CURVE_PX } from '@/constants/flow'
import { BEZIER_CUBIC_COEFF } from '@/constants/motion'

export type Orientation = 'horizontal' | 'vertical'

export interface Pt {
  x: number
  y: number
}

export type Cubic = [Pt, Pt, Pt, Pt]

export interface NodeBox {
  id: string
  x: number
  y: number
  w: number
  h: number
}

export interface PositionedFlow {
  width: number
  height: number
  boxes: Record<string, NodeBox>
}

export interface Edge {
  from: string
  to: string
  pts: Cubic
}

export interface Route {
  edges: Edge[]
}

// Grid (col, row) to pixel boxes. Vertical mode swaps the axes so the flow reads top to bottom on phones.
export function layoutStages(stages: FlowStage[], orientation: Orientation): PositionedFlow {
  const m = FLOW_METRICS[orientation]
  let maxCol = 0
  let maxRow = 0
  for (const s of stages) {
    maxCol = Math.max(maxCol, s.col)
    maxRow = Math.max(maxRow, s.row)
  }
  const horizontal = orientation === 'horizontal'
  const xCount = (horizontal ? maxCol : maxRow) + 1
  const yCount = (horizontal ? maxRow : maxCol) + 1
  const boxes: Record<string, NodeBox> = {}
  for (const s of stages) {
    const lane = horizontal ? s.col : s.row
    const row = horizontal ? s.row : s.col
    boxes[s.id] = { id: s.id, x: m.pad + lane * (m.w + m.gapX), y: m.pad + row * (m.h + m.gapY), w: m.w, h: m.h }
  }
  return {
    width: m.pad * 2 + xCount * m.w + (xCount - 1) * m.gapX,
    height: m.pad * 2 + yCount * m.h + (yCount - 1) * m.gapY,
    boxes,
  }
}

export function segmentPoints(a: NodeBox, b: NodeBox): Cubic {
  const ax = a.x + a.w / 2
  const ay = a.y + a.h / 2
  const bx = b.x + b.w / 2
  const by = b.y + b.h / 2
  const dx = bx - ax
  const dy = by - ay
  if (Math.abs(dx) >= Math.abs(dy)) {
    const s = dx >= 0 ? 1 : -1
    const x1 = s > 0 ? a.x + a.w : a.x
    const x2 = s > 0 ? b.x : b.x + b.w
    const k = Math.max(FLOW_MIN_CURVE_PX, Math.abs(x2 - x1) / 2)
    return [{ x: x1, y: ay }, { x: x1 + s * k, y: ay }, { x: x2 - s * k, y: by }, { x: x2, y: by }]
  }
  const s = dy >= 0 ? 1 : -1
  const y1 = s > 0 ? a.y + a.h : a.y
  const y2 = s > 0 ? b.y : b.y + b.h
  const k = Math.max(FLOW_MIN_CURVE_PX, Math.abs(y2 - y1) / 2)
  return [{ x: ax, y: y1 }, { x: ax, y: y1 + s * k }, { x: bx, y: y2 - s * k }, { x: bx, y: y2 }]
}

export function buildRoutes(paths: string[][], layout: PositionedFlow): Route[] {
  return paths
    .filter((ids) => ids.length > 1)
    .map((ids) => ({
      edges: ids.slice(1).map((to, i) => {
        const from = ids[i]
        return { from, to, pts: segmentPoints(layout.boxes[from], layout.boxes[to]) }
      }),
    }))
}

// Position in [0, periodMs) for any elapsed time. A frame timestamp can precede the effect's origin, and a
// negative phase would index edges[-1] (undefined), so the modulo must wrap forward.
export function loopPhase(elapsedMs: number, periodMs: number): number {
  return ((elapsedMs % periodMs) + periodMs) % periodMs
}

export function bezierAt(p: Cubic, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = BEZIER_CUBIC_COEFF * u * u * t
  const c = BEZIER_CUBIC_COEFF * u * t * t
  const d = t * t * t
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
  }
}

export function segmentD(p: Cubic): string {
  return 'M' + p[0].x + ' ' + p[0].y + ' C' + p[1].x + ' ' + p[1].y + ' ' + p[2].x + ' ' + p[2].y + ' ' + p[3].x + ' ' + p[3].y
}
