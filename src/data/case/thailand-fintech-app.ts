import type { CaseStudy } from '@/domain/types'

export const thailandFintechCase: CaseStudy = {
  projectId: 'thailand-fintech-app',
  lead: 'A confidential Thailand fintech product that is not public yet. I worked on the UI layer for its top-up and payment screens, with Riverpod state handling.',
  stack: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Freezed', 'Melos'],
  meta: [
    { label: 'Repository', value: 'Private, not public' },
    { label: 'Role', value: 'Worked on at Crosstechedu' },
  ],
  sections: [
    {
      heading: 'Product areas',
      paragraphs: [
        'Top-up and payment screens, implemented from the team\'s designs.',
      ],
    },
    {
      heading: 'My part',
      paragraphs: [
        'I worked on the UI layer for these screens with Riverpod state handling. I also took part in code reviews and release-sensitive debugging in a shared mobile/web codebase.',
      ],
    },
  ],
  proof: [],
}
