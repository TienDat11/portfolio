import { clamp } from '@/common/math'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

// Scroll progress 0..1 of a tall track whose sticky stage is one viewport high.
// trackTop is the track's distance from the viewport top (negative once scrolled into it).
export function scrollProgress(trackTop: number, trackHeight: number, viewportHeight: number): number {
  const travel = trackHeight - viewportHeight
  if (travel <= 0) return 0
  return clamp(-trackTop / travel, 0, 1)
}

// One-way mapping: progress 0..1 to a zero-based frame index.
export function frameIndexForProgress(progress: number, frameCount: number): number {
  if (frameCount <= 1) return 0
  return clamp(Math.round(progress * (frameCount - 1)), 0, frameCount - 1)
}

// File name of a zero-based frame index, e.g. 0 -> f0001.webp.
export function frameFileName(index: number, prefix: string, digits: number, ext: string): string {
  return prefix + String(index + 1).padStart(digits, '0') + ext
}

// Load order: pass 1 takes every strides[0]-th frame (plus the last frame), later passes add the
// frames the earlier passes skipped. Each index appears once. Returns one array per pass.
export function buildLoadPasses(frameCount: number, strides: readonly number[]): number[][] {
  const seen = new Set<number>()
  return strides.map((stride, pass) => {
    const picked: number[] = []
    for (let i = 0; i < frameCount; i += stride) {
      if (!seen.has(i)) picked.push(i)
    }
    const last = frameCount - 1
    if (pass === 0 && last >= 0 && !picked.includes(last)) picked.push(last)
    picked.forEach((i) => seen.add(i))
    return picked
  })
}

// The loaded frame closest to target (ties go to the earlier frame), or -1 when none is loaded.
export function nearestLoadedIndex(target: number, loaded: ReadonlySet<number>, frameCount: number): number {
  for (let d = 0; d < frameCount; d++) {
    if (loaded.has(target - d)) return target - d
    if (loaded.has(target + d)) return target + d
  }
  return -1
}

// Canvas backing store size in device pixels: CSS size times min(dpr, maxDpr).
export function backingStoreSize(cssWidth: number, cssHeight: number, dpr: number, maxDpr: number): { width: number; height: number } {
  const scale = Math.min(dpr > 0 ? dpr : 1, maxDpr)
  return { width: Math.max(1, Math.round(cssWidth * scale)), height: Math.max(1, Math.round(cssHeight * scale)) }
}

// Destination rectangle that draws a source image over a destination box like object-fit: cover.
export function coverRect(srcWidth: number, srcHeight: number, dstWidth: number, dstHeight: number): Rect {
  const scale = Math.max(dstWidth / srcWidth, dstHeight / srcHeight)
  const width = srcWidth * scale
  const height = srcHeight * scale
  return { x: (dstWidth - width) / 2, y: (dstHeight - height) / 2, width, height }
}
