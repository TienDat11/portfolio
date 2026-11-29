import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { FlowSpec } from '../../types'
import { bezierAt, buildRoutes, layoutStages, segmentD } from '../../lib/flowLayout'
import { usePrefersReducedMotion } from '../../lib/motion'

const STEP_MS = 1300
const DWELL_MS = 1000
const PACKET_OFFSET_MS = 1100
const NARROW_PX = 700
const PACKET_FILL = ['#00e5ff', '#f59e0b']

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

// Animated, read-only architecture figure. Packets travel the spec's paths via requestAnimationFrame.
// Off-screen or hidden tabs stop the loop; reduced motion shows the static diagram only.
export default function FlowFigure({ spec }: { spec: FlowSpec }) {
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
      setNarrow((entries[0]?.contentRect.width ?? 0) < NARROW_PX)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (reduced || !el) return
    let raf = 0
    let running = false
    let visible = false
    const origin = performance.now()
    const periods = routes.map((r) => r.edges.length * STEP_MS + DWELL_MS)
    const applied = { edges: '', nodes: '' }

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
        const tc = (now - origin + i * PACKET_OFFSET_MS) % periods[i]
        if (tc < n * STEP_MS) {
          const e = Math.floor(tc / STEP_MS)
          const u = easeInOut((tc - e * STEP_MS) / STEP_MS)
          const edge = route.edges[e]
          const p = bezierAt(edge.pts, u)
          packet.setAttribute('cx', String(p.x))
          packet.setAttribute('cy', String(p.y))
          packet.style.opacity = '1'
          liveEdges.push(i + ':' + e)
          activeNodes.push(u < 0.5 ? edge.from : edge.to)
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
      { threshold: 0.15 },
    )
    const onVisibility = () => sync()
    io.observe(el)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      packetRefs.current.forEach((p) => p && (p.style.opacity = '0'))
    }
  }, [reduced, routes])

  const focusId = pinned ?? hovered
  const focus = spec.stages.find((s) => s.id === focusId)
  const fbox = focus ? layout.boxes[focus.id] : undefined
  const tipAbove = fbox ? fbox.y > layout.height * 0.4 : false
  const tipX = fbox ? Math.min(Math.max(fbox.x + fbox.w / 2, 120), layout.width - 120) : 0
  const tipY = fbox ? (tipAbove ? fbox.y : fbox.y + fbox.h) : 0

  return (
    <figure className="flow-fig">
      <figcaption className="flow-cap">
        <span className="lbl">Simplified architecture</span>
        <span className="flow-title">{spec.title}</span>
      </figcaption>
      <div
        ref={wrapRef}
        className="flow-stage"
        style={{ maxWidth: narrow ? 380 : undefined }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === 'Escape') setPinned(null)
        }}
      >
        <svg
          className="flow-svg"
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
            const labelY = s.sub ? b.y + b.h * 0.44 : b.y + b.h * 0.56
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
                aria-label={order[s.id] + '. ' + s.label + '. ' + s.detail}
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
                <rect className="flow-box" x={b.x} y={b.y} width={b.w} height={b.h} rx={10} />
                <text className="flow-step" x={b.x + 12} y={b.y + 16}>
                  {String(order[s.id]).padStart(2, '0')}
                </text>
                <text className="flow-label" x={cx} y={labelY}>
                  {s.label}
                </text>
                {s.sub && (
                  <text className="flow-sub" x={cx} y={b.y + b.h * 0.8}>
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
              r={6}
              fill={PACKET_FILL[i % PACKET_FILL.length]}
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
              left: (tipX / layout.width) * 100 + '%',
              top: (tipY / layout.height) * 100 + '%',
              transform: tipAbove ? 'translate(-50%, calc(-100% - 10px))' : 'translate(-50%, 10px)',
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
        {(spec.note ? spec.note + ' ' : '') + 'Hover, focus or tap a stage for detail. Sources: ' + spec.sources.join('; ') + '.'}
      </p>
    </figure>
  )
}
