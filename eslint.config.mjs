// ESLint flat config: TypeScript, Astro, React hooks, magic numbers, the '@/' alias rule and the layer boundaries (R1-R4).
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import astro from 'eslint-plugin-astro'
import reactHooks from 'eslint-plugin-react-hooks'
import boundaries from 'eslint-plugin-boundaries'
import globals from 'globals'

const RELATIVE_PARENT_PATTERNS = [
  { group: ['../*', '../../*', '../../../*', './../*'], message: "Relative parent imports are banned. Use the '@/' alias (R2)." },
]

const MAGIC_NUMBER_IGNORE = [0, 1, -1, 2]

// Layers, inner to outer. A layer may import only the layers listed in its allow list (R4).
const PRESENTATION = ['components', 'layouts', 'pages']
const LAYER_RULES = [
  { from: 'domain', allow: [] },
  { from: 'constants', allow: [] },
  { from: 'common', allow: ['common', 'constants'] },
  { from: 'application', allow: ['application', 'domain', 'constants', 'common'] },
  { from: 'utils', allow: ['utils', 'domain', 'constants', 'common'] },
  { from: 'data', allow: ['data', 'domain', 'constants'] },
  { from: 'components', allow: [...PRESENTATION, 'application', 'domain', 'constants', 'common', 'utils', 'data'] },
  { from: 'layouts', allow: [...PRESENTATION, 'application', 'domain', 'constants', 'common', 'utils', 'data'] },
  { from: 'pages', allow: [...PRESENTATION, 'application', 'domain', 'constants', 'common', 'utils', 'data'] },
]

const ELEMENTS = [
  ['domain', 'src/domain/**'],
  ['application', 'src/application/**'],
  ['data', 'src/data/**'],
  ['constants', 'src/constants/**'],
  ['common', 'src/common/**'],
  ['utils', 'src/utils/**'],
  ['components', 'src/components/**'],
  ['layouts', 'src/layouts/**'],
  ['pages', 'src/pages/**'],
].map(([type, pattern]) => ({ type, pattern }))

export default tseslint.config(
  {
    ignores: ['dist/**', 'dist-*/**', '.astro/**', 'node_modules/**', 'public/**', '_shots/**', '.omp/**', '.ua/**', 'graphify-out/**', 'scripts/render-3d/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{ts,tsx,astro,mjs,js}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { boundaries },
    settings: {
      'boundaries/elements': ELEMENTS,
      'boundaries/include': ['src/**/*'],
      // Resolves the '@/' alias so layer checks see the real target file.
      'import/resolver': { typescript: { project: './tsconfig.json' }, node: true },
    },
    rules: {
      'no-restricted-imports': ['error', { patterns: RELATIVE_PARENT_PATTERNS }],
      'boundaries/element-types': ['error', { default: 'disallow', rules: LAYER_RULES }],
    },
  },
  {
    files: ['**/*.{ts,tsx,astro}'],
    rules: {
      '@typescript-eslint/no-magic-numbers': ['error', {
        ignore: MAGIC_NUMBER_IGNORE,
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        ignoreEnums: true,
        ignoreNumericLiteralTypes: true,
        ignoreReadonlyClassProperties: true,
        ignoreTypeIndexes: true,
      }],
    },
  },
  {
    // Build and tooling scripts are allowed literal numbers.
    files: ['scripts/**/*.mjs', 'eslint.config.mjs', 'astro.config.mjs', 'vitest.config.ts', 'playwright.config.ts', 'tests/**/*.ts', 'e2e/**/*.ts'],
    rules: { '@typescript-eslint/no-magic-numbers': 'off' },
  },
)
