import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import type { FlowFigureSpec } from '@/domain/types'
import { bezierAt, boxSidesD, buildRoutes, layoutStages, loopPhase, segmentD } from '@/utils/flowLayout'
import { usePrefersReducedMotion } from '@/utils/motion'
import { FLOW_BOX_RADIUS_PX, FLOW_CAPTION_LABEL, FLOW_DEPTH_PX, FLOW_PARALLAX_PX, FLOW_TILT_DEG, FLOW_TILT_NARROW_DEG, FLOW_HINT_TEXT, FLOW_LABEL_Y_RATIO, FLOW_NARROW_MAX_WIDTH_PX, FLOW_PACKET_FILL, FLOW_PACKET_RADIUS_PX, FLOW_STEP_LABEL_OFFSET, FLOW_STEP_PAD_LENGTH, FLOW_TIP_ABOVE_RATIO, FLOW_TIP_EDGE_PX, FLOW_TIP_GAP_PX, PERCENT } from '@/constants/flow'
import { EASE_CUBIC_POWER, EASE_IN_OUT_HALF, EASE_IN_OUT_OFFSET, EASE_IN_OUT_SCALE } from '@/constants/motion'
import { FLOW_NARROW_PX } from '@/constants/breakpoints'
import { FLOW_DWELL_MS, FLOW_PACKET_OFFSET_MS, FLOW_STEP_MS, FLOW_VISIBILITY_THRESHOLD } from '@/constants/timing'

function easeInOut(t: number): number {
  return t < EASE_IN_OUT_HALF
    ? EASE_IN_OUT_SCALE * t * t * t
    : 1 - Math.pow(-EASE_IN_OUT_OFFSET * t + EASE_IN_OUT_OFFSET, EASE_CUBIC_POWER) / EASE_IN_OUT_OFFSET
}

// Animated, read-only architecture figure. Packets travel the spec's paths via requestAnimationFrame.
// Off-screen or hidden tabs stop the loop; reduced motion shows the static diagram only.
export default function FlowFigure({ spec }: { spec: FlowFigureSpec }) {
  const reduced = usePrefersReducedMotion()
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef<HTMLDivElement>(null)
  const packetRefs = useRef<Array<SVGCircleElement | null>>([])
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({})
  const edgeRefs = useRef<Record<string, SVGPathElement | null>>({})
  const [narrow, setNarrow] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)

  const orientation = narrow ? 'vertical' : 'horizontal'
  const layout = useMemo(() => layoutStages(spec.stages, orientation), [spec.stages, orientation])
  const routes = useMemo(() => buildRoutes(spec.paths, layout), [spec.paths, layout])
  const order = useMemo(() => {
    const map: Record<string, number> = {}
    spec.stages.forEach((s, i) => {
      map[s.id] = i + 1
    })
    return map
  }, [spec.stages])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      setNarrow((entries[0]?.contentRect.width ?? 0) < FLOW_NARROW_PX)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Mouse-only pointer parallax: sets CSS vars read by .flow-svg's translate; rAF-throttled.
  useEffect(() => {
    const el = wrapRef.current
    if (reduced || !el) return
    let raf = 0
    let nx = 0
    let ny = 0
    const apply = () => {
      raf = 0
      el.style.setProperty('--flow-px', (nx * FLOW_PARALLAX_PX).toFixed(2) + 'px')
      el.style.setProperty('--flow-py', (ny * FLOW_PARALLAX_PX).toFixed(2) + 'px')
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      nx = ((e.clientX - r.left) / r.width) * 2 - 1
      ny = ((e.clientY - r.top) / r.height) * 2 - 1
      schedule()
    }
    const onLeave = () => {
      nx = 0
      ny = 0
      schedule()
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      el.style.removeProperty('--flow-px')
      el.style.removeProperty('--flow-py')
    }
  }, [reduced])

  useEffect(() => {
    const el = wrapRef.current
    if (reduced || !el) return
    let raf = 0
    let running = false
    let visible = false
    const origin = performance.now()
    const periods = routes.map((r) => r.edges.length * FLOW_STEP_MS + FLOW_DWELL_MS)
    const applied = { edges: '', nodes: '' }
    const packets = packetRefs.current

    const applyState = (liveEdges: string[], activeNodes: string[]) => {
      const ek = liveEdges.join('|')
      if (ek !== applied.edges) {
        applied.edges = ek
        Object.keys(edgeRefs.current).forEach((k) => {
          edgeRefs.current[k]?.setAttribute('data-live', String(liveEdges.indexOf(k) >= 0))
        })
      }
      const nk = activeNodes.join('|')
      if (nk !== applied.nodes) {
        applied.nodes = nk
        Object.keys(nodeRefs.current).forEach((k) => {
          nodeRefs.current[k]?.setAttribute('data-active', String(activeNodes.indexOf(k) >= 0))
        })
      }
    }

    const draw = (now: number) => {
      const liveEdges: string[] = []
      const activeNodes: string[] = []
      routes.forEach((route, i) => {
        const packet = packetRefs.current[i]
        const n = route.edges.length
        if (!packet || n === 0) return
        const tc = loopPhase(now - origin + i * FLOW_PACKET_OFFSET_MS, periods[i])
        if (tc < n * FLOW_STEP_MS) {
          const e = Math.floor(tc / FLOW_STEP_MS)
          const u = easeInOut((tc - e * FLOW_STEP_MS) / FLOW_STEP_MS)
          const edge = route.edges[e]
          const p = bezierAt(edge.pts, u)
          packet.setAttribute('cx', String(p.x))
          packet.setAttribute('cy', String(p.y))
          packet.style.opacity = '1'
          liveEdges.push(i + ':' + e)
          activeNodes.push(u < EASE_IN_OUT_HALF ? edge.from : edge.to)
        } else {
          packet.style.opacity = '0'
          activeNodes.push(route.edges[n - 1].to)
        }
      })
      applyState(liveEdges, activeNodes)
    }

    const tick = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const sync = () => {
      if (visible && !document.hidden) {
        if (!running) {
          running = true
          raf = requestAnimationFrame(tick)
        }
      } else {
        stop()
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        sync()
      },
      { threshold: FLOW_VISIBILITY_THRESHOLD },
    )
    const onVisibility = () => sync()
    io.observe(el)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      packets.forEach((p) => p && (p.style.opacity = '0'))
    }
  }, [reduced, routes])

  const focusId = pinned ?? hovered
  const focus = spec.stages.find((s) => s.id === focusId)
  const fbox = focus ? layout.boxes[focus.id] : undefined
  const tipAbove = fbox ? fbox.y > layout.height * FLOW_TIP_ABOVE_RATIO : false
  const tipX = fbox ? Math.min(Math.max(fbox.x + fbox.w / 2, FLOW_TIP_EDGE_PX), layout.width - FLOW_TIP_EDGE_PX) : 0
  const tipY = fbox ? (tipAbove ? fbox.y : fbox.y + fbox.h) : 0

  return (
    <figure className="flow-fig">
      <figcaption className="flow-cap">
        <span className="lbl">{FLOW_CAPTION_LABEL}</span>
        <span className="flow-title">{spec.title}</span>
      </figcaption>
      <div
        ref={wrapRef}
        className="flow-stage"
        style={{ maxWidth: narrow ? FLOW_NARROW_MAX_WIDTH_PX : undefined }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === 'Escape') setPinned(null)
        }}
      >
        <svg
          className="flow-svg"
          style={{ '--flow-tilt': (narrow ? FLOW_TILT_NARROW_DEG : FLOW_TILT_DEG) + 'deg' } as CSSProperties}
          viewBox={'0 0 ' + layout.width + ' ' + layout.height}
          role="group"
          aria-label={spec.title}
        >
          <defs>
            <marker id={uid + '-arrow'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className="flow-arrow" />
            </marker>
          </defs>
          {routes.flatMap((route, i) =>
            route.edges.map((edge, e) => (
              <path
                key={i + '-' + e}
                ref={(el) => {
                  edgeRefs.current[i + ':' + e] = el
                }}
                d={segmentD(edge.pts)}
                className="flow-edge"
                data-live="false"
                markerEnd={'url(#' + uid + '-arrow)'}
              />
            )),
          )}
          {spec.stages.map((s) => {
            const b = layout.boxes[s.id]
            const cx = b.x + b.w / 2
            const labelY = s.sub ? b.y + b.h * FLOW_LABEL_Y_RATIO.withSub : b.y + b.h * FLOW_LABEL_Y_RATIO.withoutSub
            return (
              <g
                key={s.id}
                ref={(el) => {
                  nodeRefs.current[s.id] = el
                }}
                className="flow-node"
                data-active="false"
                tabIndex={0}
                role="button"
                aria-describedby={uid + '-desc-' + s.id}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHovered(s.id)
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setHovered((h) => (h === s.id ? null : h))
                }}
                onFocus={() => setHovered(s.id)}
                onBlur={() => setHovered((h) => (h === s.id ? null : h))}
                onClick={() => setPinned((p) => (p === s.id ? null : s.id))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setPinned((p) => (p === s.id ? null : s.id))
                  }
                }}
              >
                <desc id={uid + '-desc-' + s.id}>{s.detail}</desc>
                <path className="flow-box-side" d={boxSidesD(b, FLOW_DEPTH_PX)} />
                <rect className="flow-box" x={b.x} y={b.y} width={b.w} height={b.h} rx={FLOW_BOX_RADIUS_PX} />
                <text className="flow-step" x={b.x + FLOW_STEP_LABEL_OFFSET.x} y={b.y + FLOW_STEP_LABEL_OFFSET.y}>
                  {String(order[s.id]).padStart(FLOW_STEP_PAD_LENGTH, '0')}
                </text>
                <text className="flow-label" x={cx} y={labelY}>
                  {s.label}
                </text>
                {s.sub && (
                  <text className="flow-sub" x={cx} y={b.y + b.h * FLOW_LABEL_Y_RATIO.sub}>
                    {s.sub}
                  </text>
                )}
              </g>
            )
          })}
          {routes.map((route, i) => (
            <circle
              key={'packet-' + i}
              ref={(el) => {
                packetRefs.current[i] = el
              }}
              className="flow-packet"
              r={FLOW_PACKET_RADIUS_PX}
              fill={FLOW_PACKET_FILL[i % FLOW_PACKET_FILL.length]}
              cx={route.edges[0].pts[0].x}
              cy={route.edges[0].pts[0].y}
            />
          ))}
        </svg>
        {focus && fbox && (
          <div
            className="flow-tip"
            aria-hidden="true"
            style={{
              left: (tipX / layout.width) * PERCENT + '%',
              top: (tipY / layout.height) * PERCENT + '%',
              transform: tipAbove ? `translate(-50%, calc(-100% - ${FLOW_TIP_GAP_PX}px))` : `translate(-50%, ${FLOW_TIP_GAP_PX}px)`,
            }}
          >
            <p className="flow-tip-title">{focus.label}</p>
            <p>{focus.detail}</p>
          </div>
        )}
      </div>
      <ol className="sr-only">
        {spec.stages.map((s) => (
          <li key={s.id}>
            {s.label}: {s.detail}
          </li>
        ))}
      </ol>
      <p className="flow-note">
        {(spec.note ? spec.note + ' ' : '') + FLOW_HINT_TEXT}
      </p>
    </figure>
  )
}