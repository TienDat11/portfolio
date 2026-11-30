export type ThemeMode = 'light' | 'dark'
// Theme keys shared by the head script, the toggle and the layout.
export const THEME_STORAGE_KEY = 'theme'
export const THEME_ROOT_ATTRIBUTE = 'data-theme'
export const THEME_LIGHT = 'light'
export const THEME_DARK = 'dark'
export const THEME_COLOR_META = 'meta[name="theme-color"]'
export const THEME_COLOR_BY_MODE: Record<ThemeMode, string> = { light: '#fff4d6', dark: '#121b52' }
export const THEME_DARK_QUERY = '(prefers-color-scheme: dark)'
export const THEME_LIGHT_QUERY = '(prefers-color-scheme: light)'
export const THEME_TOGGLE_ID = 'theme-toggle'
export const THEME_TOGGLE_LABEL_TO_DARK = 'Switch to dark theme'
export const THEME_TOGGLE_LABEL_TO_LIGHT = 'Switch to light theme'
