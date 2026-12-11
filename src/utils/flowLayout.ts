import type { FlowStage } from '@/domain/types'
import { FLOW_LOOP_OUT_PX, FLOW_METRICS, FLOW_MIN_CURVE_PX, FLOW_SKIP_BOX_RATIO } from '@/constants/flow'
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
  // Vertical mode stacks the stages in one column; edges that skip a box then loop around its right side.
  stacked?: boolean
}

export interface Edge {
  from: string
  to: string
  pts: Cubic
}

export interface Route {
  edges: Edge[]
}

// Grid (col, row) to pixel boxes. Vertical mode (phones) stacks the stages in spec order in a single column,
// so the boxes stay wide enough for legible text; gapX is the gutter on the right where skipping edges loop.
export function layoutStages(stages: FlowStage[], orientation: Orientation): PositionedFlow {
  const m = FLOW_METRICS[orientation]
  const boxes: Record<string, NodeBox> = {}
  if (orientation === 'vertical') {
    stages.forEach((s, i) => {
      boxes[s.id] = { id: s.id, x: m.pad, y: m.pad + i * (m.h + m.gapY), w: m.w, h: m.h }
    })
    return { width: m.pad * 2 + m.w + m.gapX, height: m.pad * 2 + stages.length * m.h + (stages.length - 1) * m.gapY, boxes, stacked: true }
  }
  let maxCol = 0
  let maxRow = 0
  for (const s of stages) {
    maxCol = Math.max(maxCol, s.col)
    maxRow = Math.max(maxRow, s.row)
  }
  for (const s of stages) {
    boxes[s.id] = { id: s.id, x: m.pad + s.col * (m.w + m.gapX), y: m.pad + s.row * (m.h + m.gapY), w: m.w, h: m.h }
  }
  return {
    width: m.pad * 2 + (maxCol + 1) * m.w + maxCol * m.gapX,
    height: m.pad * 2 + (maxRow + 1) * m.h + maxRow * m.gapY,
    boxes,
  }
}

// loopOutPx > 0 lets an edge between non-adjacent boxes of one column leave and enter on the right side.
export function segmentPoints(a: NodeBox, b: NodeBox, loopOutPx = 0): Cubic {
  const ax = a.x + a.w / 2
  const ay = a.y + a.h / 2
  const bx = b.x + b.w / 2
  const by = b.y + b.h / 2
  const dx = bx - ax
  const dy = by - ay
  if (loopOutPx > 0 && Math.abs(dx) < 1 && Math.abs(dy) > FLOW_SKIP_BOX_RATIO * a.h) {
    const x = a.x + a.w
    return [{ x, y: ay }, { x: x + loopOutPx, y: ay }, { x: x + loopOutPx, y: by }, { x, y: by }]
  }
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
        return { from, to, pts: segmentPoints(layout.boxes[from], layout.boxes[to], layout.stacked ? FLOW_LOOP_OUT_PX : 0) }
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

// Right and bottom faces of a box extruded by depth px (down-right), drawn behind the front face.
export function boxSidesD(b: NodeBox, depth: number): string {
  const r = b.x + b.w
  const btm = b.y + b.h
  return (
    'M' + r + ' ' + b.y + ' L' + (r + depth) + ' ' + (b.y + depth) + ' L' + (r + depth) + ' ' + (btm + depth) + ' L' + r + ' ' + btm + ' Z ' +
    'M' + b.x + ' ' + btm + ' L' + (b.x + depth) + ' ' + (btm + depth) + ' L' + (r + depth) + ' ' + (btm + depth) + ' L' + r + ' ' + btm + ' Z'
  )
}

export function segmentD(p: Cubic): string {
  return 'M' + p[0].x + ' ' + p[0].y + ' C' + p[1].x + ' ' + p[1].y + ' ' + p[2].x + ' ' + p[2].y + ' ' + p[3].x + ' ' + p[3].y
}
