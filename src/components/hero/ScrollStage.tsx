import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/utils/motion'
import { backingStoreSize, buildLoadPasses, coverRect, frameFileName, frameIndexForProgress, nearestLoadedIndex, scrollProgress } from '@/utils/scrub'
import {
  HERO_CANVAS_FRAME_ATTR,
  HERO_CANVAS_READY_ATTR,
  HERO_FRAME_COUNT,
  HERO_FRAME_DIGITS,
  HERO_FRAME_EXT,
  HERO_FRAME_PREFIX,
  HERO_LOAD_CONCURRENCY,
  HERO_LOAD_STRIDES,
  HERO_MAX_DPR,
  HERO_MOBILE_QUERY,
  HERO_SEQ_DIR,
  HERO_TRACK_SELECTOR,
} from '@/constants/hero'
import type { HeroVariant } from '@/constants/hero'

const BASE = import.meta.env.BASE_URL

function useMobileSet(): boolean {
  const [mobile, setMobile] = useState(() => window.matchMedia(HERO_MOBILE_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(HERO_MOBILE_QUERY)
    const onChange = () => setMobile(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return mobile
}

// Draws the scroll-scrubbed frame sequence on a canvas over the server-rendered poster.
// Scroll progress maps one way to a frame index; nothing autoplays. Reduced motion renders nothing.
export default function ScrollStage() {
  const reduced = usePrefersReducedMotion()
  const mobile = useMobileSet()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const track = canvas?.closest<HTMLElement>(HERO_TRACK_SELECTOR)
    const ctx = canvas?.getContext('2d')
    if (reduced || !canvas || !track || !ctx) return

    const variant: HeroVariant = mobile ? 'mobile' : 'desktop'
    const frameCount = HERO_FRAME_COUNT[variant]
    const dir = BASE + HERO_SEQ_DIR[variant]
    const [firstPass = [], ...laterPasses] = buildLoadPasses(frameCount, HERO_LOAD_STRIDES)
    const images = new Map<number, HTMLImageElement>()
    const loaded = new Set<number>()
    const queue: number[] = [...firstPass]
    let active = 0
    let target = 0
    let drawn = -1
    let dirty = true
    let rafId: number | null = null
    let started = false
    let laterQueued = false
    let disposed = false

    const hidden = () => document.visibilityState === 'hidden'

    function render() {
      rafId = null
      if (!ctx || !canvas || hidden()) return
      const index = nearestLoadedIndex(target, loaded, frameCount)
      const image = images.get(index)
      if (!image || (index === drawn && !dirty)) return
      const { width, height } = canvas
      const rect = coverRect(image.naturalWidth, image.naturalHeight, width, height)
      ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height)
      drawn = index
      dirty = false
      canvas.setAttribute(HERO_CANVAS_FRAME_ATTR, String(index + 1))
      canvas.setAttribute(HERO_CANVAS_READY_ATTR, 'true')
    }

    function requestDraw() {
      if (rafId === null && !hidden()) rafId = requestAnimationFrame(render)
    }

    function readTarget() {
      const rect = track!.getBoundingClientRect()
      const next = frameIndexForProgress(scrollProgress(rect.top, rect.height, window.innerHeight), frameCount)
      if (next !== target) {
        target = next
        requestDraw()
      }
    }

    function pump() {
      while (!disposed && started && !hidden() && active < HERO_LOAD_CONCURRENCY && queue.length) {
        const index = queue.shift() as number
        const image = new Image()
        image.decoding = 'async'
        image.src = dir + frameFileName(index, HERO_FRAME_PREFIX, HERO_FRAME_DIGITS, HERO_FRAME_EXT)
        active++
        image
          .decode()
          .then(() => {
            if (disposed) return
            images.set(index, image)
            loaded.add(index)
            if (nearestLoadedIndex(target, loaded, frameCount) === index) requestDraw()
          })
          .catch(() => undefined)
          .finally(() => {
            active--
            pump()
          })
      }
    }

    function onScroll() {
      readTarget()
      if (!laterQueued) {
        laterQueued = true
        laterPasses.forEach((pass) => queue.push(...pass))
        pump()
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect()
      const size = backingStoreSize(rect.width, rect.height, window.devicePixelRatio, HERO_MAX_DPR)
      if (canvas!.width === size.width && canvas!.height === size.height) return
      canvas!.width = size.width
      canvas!.height = size.height
      ctx!.imageSmoothingQuality = 'high'
      dirty = true
      requestDraw()
    }

    function onVisibility() {
      if (hidden()) {
        if (rafId !== null) cancelAnimationFrame(rafId)
        rafId = null
      } else {
        dirty = true
        requestDraw()
        pump()
      }
    }

    // Loading starts after the window load event so the poster stays the LCP and nothing competes with it.
    function start() {
      started = true
      pump()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    readTarget()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })

    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('load', start)
      document.removeEventListener('visibilitychange', onVisibility)
      if (rafId !== null) cancelAnimationFrame(rafId)
      canvas.removeAttribute(HERO_CANVAS_READY_ATTR)
      canvas.removeAttribute(HERO_CANVAS_FRAME_ATTR)
    }
  }, [reduced, mobile])

  if (reduced) return null
  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
}
