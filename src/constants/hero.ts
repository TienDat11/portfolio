// Scroll-scrub hero: asset paths (relative to the site base), frame counts, caps and schedule numbers.
export type HeroVariant = 'desktop' | 'mobile'

export const HERO_POSTER_PATH = 'hero-poster.webp'
export const HERO_POSTER_WIDTH_PX = 1920
export const HERO_POSTER_HEIGHT_PX = 1080
export const HERO_POSTER_MAX_BYTES = 153600

export const HERO_SEQ_DIR: Record<HeroVariant, string> = { desktop: 'seq/desktop/', mobile: 'seq/mobile/' }
export const HERO_FRAME_COUNT: Record<HeroVariant, number> = { desktop: 192, mobile: 96 }
export const HERO_SEQ_MAX_BYTES: Record<HeroVariant, number> = { desktop: 8388608, mobile: 3145728 }
export const HERO_FRAME_PREFIX = 'f'
export const HERO_FRAME_DIGITS = 4
export const HERO_FRAME_EXT = '.webp'
export const HERO_SEQ_URL_FRAGMENT = '/seq/'

// Viewports at or below this width use the 96-frame mobile set (one below the tablet breakpoint).
export const HERO_MOBILE_QUERY = '(max-width: 767px)'

// Scroll length of the tall section, in viewport heights. CSS reads these as custom properties.
export const HERO_SCROLL_VH: Record<HeroVariant, number> = { desktop: 350, mobile: 300 }

// Progressive loading: every 8th frame, then 4th, 2nd, then the rest. The first pass is the initial load.
const HERO_STRIDE_COARSE = 8
const HERO_STRIDE_MEDIUM = 4
export const HERO_LOAD_STRIDES = [HERO_STRIDE_COARSE, HERO_STRIDE_MEDIUM, 2, 1]
export const HERO_LOAD_CONCURRENCY = 4
// Frames requested before the first scroll: the first pass plus the final frame. Desktop 25, mobile 13.
export const HERO_INITIAL_FRAME_CAP = 26

// Backing store is the viewport size times min(devicePixelRatio, this).
export const HERO_MAX_DPR = 2

// Data attributes the island writes on the canvas. The e2e suite reads them.
export const HERO_CANVAS_READY_ATTR = 'data-ready'
export const HERO_CANVAS_FRAME_ATTR = 'data-frame'
export const HERO_TRACK_SELECTOR = '.hero'

export const HERO_SR_DESCRIPTION =
  'Decorative animation of three-dimensional app icons that turn as you scroll. All hero content is in the text below.'
