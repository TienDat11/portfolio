// DOM ids and class names read or written by inline scripts. Keep in sync with the markup.
export const DOM_ID = {
  copyEmail: 'copy-email',
  copyStatus: 'copy-status',
} as const

export const DOM_CLASS = {
  siteHeader: 'site-header',
  headerScrolled: 'is-scrolled',
  js: 'js',
  caseProgress: 'case-progress',
} as const

export const COPY_MESSAGE = {
  copied: 'Email copied.',
  failedPrefix: 'Copy failed. The address is ',
  failedSuffix: '.',
} as const
