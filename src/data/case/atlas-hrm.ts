import type { CaseStudy } from '@/domain/types'

export const atlasHrmCase: CaseStudy = {
  projectId: 'atlas-hrm',
  lead: 'Atlas HRM is a planned HR dashboard built around Vue 3. The public repository holds the plan and project notes, and the application source is not published yet.',
  stack: ['Vue 3', 'Pinia', 'Vue Router', 'Axios'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub, planning files only' },
    { label: 'Status', value: 'Planning; no application code published' },
  ],
  sections: [
    {
      heading: 'The plan',
      paragraphs: [
        'CLAUDE.md and PLAN.md set out the intended stack: Vue 3 with the Composition API, Pinia for state, Vue Router and Axios. These are stated intentions, not running code.',
      ],
    },
    {
      heading: 'What is in the repository',
      paragraphs: [
        'The default branch holds three files: CLAUDE.md, PLAN.md and README.md. There is no src folder and no package.json.',
      ],
    },
    {
      heading: 'Next step',
      paragraphs: [
        'Publish the application source. A case study with build and test evidence can follow once it exists.',
      ],
    },
    {
      heading: 'Stated tooling',
      paragraphs: [
        'CLAUDE.md also names SCSS in the intended stack, and the README repeats the same plan. Neither file shows that the tools are installed or configured.',
      ],
    },
  ],
  proof: [
    {
      value: '5 commits',
      label: 'planning commits from my GitHub identities, all on 12 April 2026',
      source: 'GitHub history, TienDat11/atlas-hrm',
    },
  ],
}
