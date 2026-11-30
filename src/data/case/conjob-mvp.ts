import type { CaseStudy } from '@/domain/types'

export const conjobMvpCase: CaseStudy = {
  projectId: 'conjob-mvp',
  lead: 'ConJob MVP Social is a web MVP built with the Next.js App Router and TypeScript. I am the sole author in its repository history.',
  stack: ['Next.js', 'TypeScript', 'React'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Commits', value: '39 of 39 from my GitHub identities' },
  ],
  sections: [
    {
      heading: 'Stack',
      paragraphs: [
        'The app uses the Next.js App Router with TypeScript. Routes live under src/app, including an (auth)/login page.',
      ],
    },
    {
      heading: 'Version note',
      paragraphs: [
        'package.json pins Next.js 15.0.0-rc.0 and React 19 RC. Both are pre-release versions, so this MVP runs on release candidates rather than stable releases.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Move to stable Next.js and React releases before adding features.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 39 commits from my identities, from 15 September 2024 to 12 March 2026.',
      ],
    },
    {
      heading: 'Routing',
      paragraphs: [
        'Route files under src/app follow the App Router convention. Route groups such as (auth) hold the login page. package.json declares TypeScript ^5.',
      ],
    },
  ],
  proof: [
    {
      value: '39 of 39',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/ConJob_Mvp_Social',
    },
  ],
}
