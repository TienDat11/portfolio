// Project ids and preview kinds that the pages refer to by name.
export const HERO_PROJECT_ID = 'uniguide-ai-v2'
export const HERO_PREVIEW_KIND = 'terminal'

// Home-card description length, in characters. Fits the 3-line card clamp without truncation.
export const PROJECT_DESCRIPTION_MIN = 70
export const PROJECT_DESCRIPTION_MAX = 125

// Home page order of the four featured case studies; every other project is a one-line row.
export const FEATURED_PROJECT_IDS = ['uniguide-ai-v2', 'realestate-legal-rag', 'thailand-fintech-app', 'connect-car-booking'] as const
// "More projects" rows, in home page order: AI, then mobile, then the rest.
export const OTHER_PROJECT_IDS = [
  'channelpilot',
  'orderpilot',
  'ticketflow-edu',
  'huec-it-chatbot',
  'facefind',
  'tennis-analytics',
  'omp-harness',
  'maestro',
  'family-health',
  'happyco',
  'gplx-600',
  'famhub',
  'bstories',
  'docqueue',
  'crosstechedu-crm',
  'mail-infrastructure',
  'room-rental',
  'kintai',
  'atlas-hrm',
  'conjob-mvp',
] as const
export const ROW_TECH_COUNT = 3

// Store-app cards on the home page: project id, display name, screenshot in public/apps and its height in px.
export const STORE_APP_IMAGE_DIR = 'apps/'
export const STORE_APP_WIDTH_PX = 480
export const STORE_APP_MAX_BYTES = 61440
export const STORE_APPS = [
  { projectId: 'connect-car-booking', name: 'Connect Car Booking', file: 'connect-car.webp', heightPx: 1038 },
  { projectId: 'family-health', name: 'Family Health', file: 'family-health.webp', heightPx: 1040 },
  { projectId: 'happyco', name: 'HappyCo (Kho Mộc)', file: 'happyco.webp', heightPx: 1038 },
  { projectId: 'famhub', name: 'FamHub', file: 'famhub.webp', heightPx: 1044 },
  { projectId: 'gplx-600', name: 'GPLX 600', file: 'gplx.webp', heightPx: 1042 },
] as const
