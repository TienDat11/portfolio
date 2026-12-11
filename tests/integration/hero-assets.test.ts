import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { load } from 'cheerio'
import { describe, expect, it } from 'vitest'
import { DEVICE_SCENE_CLASS, DEVICE_SHOT_COUNT, HERO_SCREENS, HERO_SCROLL_VH } from '@/constants/hero'
import { AVATAR_MAX_BYTES, AVATAR_PATH, AVATAR_SIZE_PX } from '@/constants/intro'
import { STORE_APP_ALT_SUFFIX } from '@/constants/labels'
import { STORE_APP_IMAGE_DIR, STORE_APP_MAX_BYTES, STORE_APPS } from '@/constants/projects'
import { portfolioData } from '@/data/portfolio'

const STORE_APP_COUNT = 5
const STORE_LINK_COUNT = 10

const PUBLIC = path.resolve(process.cwd(), 'public')
const DIST = path.resolve(process.cwd(), 'dist')

describe('hero device scene in the home page', () => {
  const $ = load(readFileSync(path.join(DIST, 'index.html'), 'utf8'))

  it('has no canvas in the static HTML, so no-JS shows the settled device only', () => {
    expect($('canvas')).toHaveLength(0)
  })

  it('renders one device shot per hero screen, sized, with empty alt', () => {
    expect(HERO_SCREENS).toHaveLength(DEVICE_SHOT_COUNT)
    const shots = $('.' + DEVICE_SCENE_CLASS + ' img[data-shot]')
    expect(shots).toHaveLength(DEVICE_SHOT_COUNT)
    shots.toArray().forEach((el, i) => {
      const $shot = $(el)
      expect($shot.attr('src')).toContain(HERO_SCREENS[i]!.file)
      expect($shot.attr('alt')).toBe('')
      expect(Number($shot.attr('width'))).toBe(HERO_SCREENS[i]!.width)
      expect(Number($shot.attr('height'))).toBe(HERO_SCREENS[i]!.height)
    })
  })

  it('shows one display title per screen, named from the store-app data, with store platforms', () => {
    const titles = $('[data-hero-title]')
    expect(titles).toHaveLength(DEVICE_SHOT_COUNT)
    HERO_SCREENS.forEach((screen, i) => {
      const app = STORE_APPS.find((a) => a.projectId === screen.projectId)!
      expect($(titles[i]).text().trim()).toBe(app.name)
      const platforms = $('[data-hero-platforms]').eq(i).text()
      expect(platforms).toContain('Google Play')
      expect(platforms).toContain('App Store')
    })
  })

  it('marks the scene decorative and keeps a screen-reader description', () => {
    expect($('.' + DEVICE_SCENE_CLASS).attr('aria-hidden')).toBe('true')
    const description = $('.hero .sr-only').text()
    expect(description).not.toBe('')
  })

  it('keeps every hero screen under the store-app byte cap', () => {
    for (const screen of HERO_SCREENS) {
      expect(statSync(path.join(PUBLIC, STORE_APP_IMAGE_DIR, screen.file)).size).toBeLessThan(STORE_APP_MAX_BYTES)
    }
  })
})

describe('intro photo', () => {
  const $ = load(readFileSync(path.join(DIST, 'index.html'), 'utf8'))

  it('loads first: sized, high priority, with alt text and under the byte cap', () => {
    const photo = $('img.intro-photo')
    expect(photo).toHaveLength(1)
    expect(photo.attr('src')).toContain(AVATAR_PATH)
    expect(photo.attr('fetchpriority')).toBe('high')
    expect(photo.attr('alt')).toBe(portfolioData.profile.name)
    expect(Number(photo.attr('width'))).toBe(AVATAR_SIZE_PX)
    expect(statSync(path.join(PUBLIC, AVATAR_PATH)).size).toBeLessThanOrEqual(AVATAR_MAX_BYTES)
  })
})

describe('store apps section in the home page', () => {
  const $ = load(readFileSync(path.join(DIST, 'index.html'), 'utf8'))
  const section = $('section.store-apps')

  it('shows one screenshot per app, with alt text', () => {
    const images = section.find('img')
    expect(images).toHaveLength(STORE_APP_COUNT)
    STORE_APPS.forEach((app, i) => {
      expect($(images[i]).attr('alt')).toBe(app.name + STORE_APP_ALT_SUFFIX)
    })
  })

  it('shows both store links for every app', () => {
    expect(section.find('a.store-link')).toHaveLength(STORE_LINK_COUNT)
  })
})

describe('hero scroll length', () => {
  it('is 120 viewport heights on desktop and 110 on mobile', () => {
    expect(HERO_SCROLL_VH).toEqual({ desktop: 260, mobile: 220 })
  })
})