import { describe, expect, it } from 'vitest'
import { FLOW_LOOP_OUT_PX, FLOW_METRICS, FLOW_MIN_CURVE_PX } from '@/constants/flow'
import { BEZIER_CUBIC_COEFF } from '@/constants/motion'
import type { FlowStage } from '@/domain/types'
import { bezierAt, boxSidesD, buildRoutes, layoutStages, segmentD, segmentPoints, type NodeBox, loopPhase } from '@/utils/flowLayout'

const stage = (id: string, col: number, row: number): FlowStage => ({ id, label: id, detail: id + ' detail', col, row })
const H = FLOW_METRICS.horizontal
const V = FLOW_METRICS.vertical
const box = (id: string, x: number, y: number, w = 100, h = 50): NodeBox => ({ id, x, y, w, h })

describe('boxSidesD', () => {
  it('draws the right and bottom extrusion faces offset by depth', () => {
    expect(boxSidesD(box('a', 0, 0, 100, 50), 8)).toBe('M100 0 L108 8 L108 58 L100 50 Z M0 50 L8 58 L108 58 L100 50 Z')
  })
})

describe('layoutStages', () => {
  it('places a third grid row below the second and grows the height to fit', () => {
    const out = layoutStages([stage('a', 0, 0), stage('b', 0, 1), stage('c', 1, 2)], 'horizontal')
    expect(out.boxes.c.y).toBe(H.pad + 2 * (H.h + H.gapY))
    expect(out.height).toBe(H.pad * 2 + 3 * H.h + 2 * H.gapY)
  })

  it('places grid cells left to right and top to bottom in horizontal mode', () => {
    const flow = layoutStages([stage('a', 0, 0), stage('b', 1, 0), stage('c', 1, 1)], 'horizontal')
    expect(flow.boxes.a.x).toBe(H.pad)
    expect(flow.boxes.b.x).toBe(H.pad + H.w + H.gapX)
    expect(flow.boxes.c.y).toBe(H.pad + H.h + H.gapY)
    expect(flow.width).toBe(H.pad * 2 + 2 * H.w + H.gapX)
    expect(flow.height).toBe(H.pad * 2 + 2 * H.h + H.gapY)
  })
  it('stacks the stages in one column in spec order in vertical mode', () => {
    const flow = layoutStages([stage('a', 0, 0), stage('b', 1, 0), stage('c', 1, 1)], 'vertical')
    expect(flow.stacked).toBe(true)
    expect(flow.boxes.b.x).toBe(V.pad)
    expect(flow.boxes.b.y).toBe(V.pad + V.h + V.gapY)
    expect(flow.boxes.c.y).toBe(V.pad + 2 * (V.h + V.gapY))
    expect(flow.width).toBe(V.pad * 2 + V.w + V.gapX)
    expect(flow.height).toBe(V.pad * 2 + 3 * V.h + 2 * V.gapY)
  })
  it('keeps each box id equal to its stage id', () => {
    const flow = layoutStages([stage('x', 0, 0), stage('y', 2, 1)], 'horizontal')
    expect(Object.keys(flow.boxes).sort()).toEqual(['x', 'y'])
    expect(flow.boxes.y.id).toBe('y')
  })
})

describe('segmentPoints', () => {
  it('leaves the right edge of a box and enters the left edge of a box to its right', () => {
    const pts = segmentPoints(box('a', 0, 0), box('b', 300, 0))
    expect(pts[0]).toEqual({ x: 100, y: 25 })
    expect(pts[3]).toEqual({ x: 300, y: 25 })
  })
  it('uses the minimum curve length when the gap is short', () => {
    const pts = segmentPoints(box('a', 0, 0), box('b', 110, 0))
    expect(pts[1].x).toBe(100 + Math.max(FLOW_MIN_CURVE_PX, 5))
  })
  it('leaves the left edge of a box and enters the right edge when travelling left', () => {
    const pts = segmentPoints(box('a', 300, 0), box('b', 0, 0))
    expect(pts[0].x).toBe(300)
    expect(pts[3].x).toBe(100)
  })
  it('routes vertically when the vertical distance dominates', () => {
    const pts = segmentPoints(box('a', 0, 0), box('b', 0, 300))
    expect(pts[0]).toEqual({ x: 50, y: 50 })
    expect(pts[3]).toEqual({ x: 50, y: 300 })
  })
  it('routes upward when the target is above the source', () => {
    const pts = segmentPoints(box('a', 0, 300), box('b', 0, 0))
    expect(pts[0].y).toBe(300)
    expect(pts[3].y).toBe(50)
  })
})

describe('segmentPoints loop', () => {
  it('loops around the right side when a stacked edge skips a box', () => {
    const pts = segmentPoints(box('a', 0, 0), box('b', 0, 300), FLOW_LOOP_OUT_PX)
    expect(pts[0]).toEqual({ x: 100, y: 25 })
    expect(pts[1]).toEqual({ x: 100 + FLOW_LOOP_OUT_PX, y: 25 })
    expect(pts[3]).toEqual({ x: 100, y: 325 })
  })
  it('keeps the straight vertical route for adjacent stacked boxes', () => {
    const pts = segmentPoints(box('a', 0, 0), box('b', 0, 80), FLOW_LOOP_OUT_PX)
    expect(pts[0]).toEqual({ x: 50, y: 50 })
  })
})

describe('buildRoutes', () => {
  it('drops single-node paths and makes one edge per consecutive pair', () => {
    const flow = layoutStages([stage('a', 0, 0), stage('b', 1, 0), stage('c', 2, 0)], 'horizontal')
    const routes = buildRoutes([['a'], ['a', 'b', 'c'], []], flow)
    expect(routes).toHaveLength(1)
    expect(routes[0].edges.map((e) => e.from + '>' + e.to)).toEqual(['a>b', 'b>c'])
    expect(routes[0].edges[0].pts).toEqual(segmentPoints(flow.boxes.a, flow.boxes.b))
  })
})

describe('bezierAt and segmentD', () => {
  const p = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 20, y: 10 }] as const
  it('returns the end points at t=0 and t=1', () => {
    expect(bezierAt([...p], 0)).toEqual(p[0])
    expect(bezierAt([...p], 1)).toEqual(p[3])
  })
  it('weights the control points at t=0.5 with the cubic Bernstein coefficients', () => {
    const mid = bezierAt([...p], 0.5)
    const expectX = 0.125 * p[0].x + 0.375 * p[1].x + 0.375 * p[2].x + 0.125 * p[3].x
    expect(mid.x).toBeCloseTo(expectX, 10)
    expect(BEZIER_CUBIC_COEFF).toBe(3)
  })
  it('serialises a cubic as an SVG path with a move and one curve command', () => {
    expect(segmentD([...p])).toBe('M0 0 C10 0 10 10 20 10')
  })
})

describe('loopPhase', () => {
  it('keeps a negative elapsed time inside [0, period) so no edge index goes negative', () => {
    expect(loopPhase(-1, 100)).toBe(99)
    expect(loopPhase(-5000, 2400)).toBeGreaterThanOrEqual(0)
    expect(loopPhase(-5000, 2400)).toBeLessThan(2400)
  })
  it('wraps positive elapsed time and keeps zero at zero', () => {
    expect(loopPhase(250, 100)).toBe(50)
    expect(loopPhase(0, 100)).toBe(0)
  })
})
