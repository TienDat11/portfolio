// Hero: a pinned CSS-3D device stage. An inline script maps scroll progress to one custom
// property (--hero-t) on the scene and to a data-screen index that cross-fades the real store
// screenshots on the device screen. The device is DOM plus transforms: no canvas, no frame
// sequence, no library. No-JS and reduced motion render the settled static pose with shot 0.

export type HeroVariant = 'desktop' | 'mobile'

// Scroll length of the tall section, in viewport heights. CSS reads these as custom properties.
export const HERO_SCROLL_VH: Record<HeroVariant, number> = { desktop: 260, mobile: 220 }

// Selectors, attributes and variable names the inline script reads or writes. The e2e suite reads them too.
export const HERO_TRACK_SELECTOR = '.hero'
export const DEVICE_SCENE_CLASS = 'device-scene'
export const DEVICE_SCREEN_ATTR = 'data-screen'
export const DEVICE_PROGRESS_VAR = '--hero-t'
export const DEVICE_MOTION_QUERY = '(prefers-reduced-motion: no-preference)'

// Screens on the device, in cross-fade order. projectId is a STORE_APPS entry (its name and store links
// feed the display title). file is in public/apps; width and height are the file's pixel size.
// Phone-in-phone store images are cropped to the inner screen; family-health is left out (tilted phones).
export const HERO_SCREENS = [
  { projectId: 'connect-car-booking', file: 'hero-connect-car.webp', width: 336, height: 726 },
  { projectId: 'happyco', file: 'hero-happyco.webp', width: 344, height: 764 },
  { projectId: 'gplx-600', file: 'hero-gplx.webp', width: 360, height: 760 },
  { projectId: 'famhub', file: 'famhub.webp', width: 480, height: 1044 },
] as const

// Number of screen cross-fade rules in global.css; keep in sync with HERO_SCREENS.
export const DEVICE_SHOT_COUNT = 4

export const HERO_SR_DESCRIPTION =
  'A three-dimensional phone rotates as you scroll while real app screenshots cross-fade on its screen. All page content is in text above and below it.'
export const HERO_SECTION_LABEL = 'Apps in 3D'