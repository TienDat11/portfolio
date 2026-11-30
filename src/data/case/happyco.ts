import type { CaseStudy } from '@/domain/types'

export const happycoCase: CaseStudy = {
  projectId: 'happyco',
  lead: 'HappyCo is a Flutter e-commerce app organised with Clean Architecture. Its README sets out the layers, and the project uses the BLoC pattern with tests.',
  stack: ['Flutter', 'Dart', 'BLoC', 'Clean Architecture'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Commits', value: '39 of 39 from my GitHub identities' },
  ],
  sections: [
    {
      heading: 'Layering',
      paragraphs: [
        'The README describes UI, domain, data and repository layers. The architecture is written down in the repository.',
      ],
    },
    {
      heading: 'State and tests',
      paragraphs: [
        'The app uses flutter_bloc ^8.1.6 and bloc_test ^9.1.7. The README includes Testing and Deployment sections.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 39 commits from my identities, from 15 December 2025 to 17 February 2026.',
      ],
    },
    {
      heading: 'Build and logging',
      paragraphs: [
        'The project is a single Flutter app at version 1.0.0+1. It depends on talker_bloc_logger, so BLoC events and state changes can be logged while developing.',
      ],
    },
  ],
  proof: [
    {
      value: '39 of 39',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/HappyCo',
    },
  ],
}
