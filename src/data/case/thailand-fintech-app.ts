import type { CaseStudy } from '@/domain/types'

export const thailandFintechCase: CaseStudy = {
  projectId: 'thailand-fintech-app',
  lead: 'A confidential fintech product for the Thailand market, not listed on the app stores under its real name. The product team keeps the repository private, so the case below describes the architecture and my parts without the client name.',
  stack: ['Flutter', 'Dart', 'Melos', 'Phrase Strings', 'Firebase Test Lab', 'Riverpod', 'go_router', 'Freezed'],
  meta: [
    { label: 'Repository', value: 'Private, not public' },
    { label: 'Role', value: 'QA and localisation, at Crosstechedu' },
  ],
  sections: [
    {
      heading: 'What the product is',
      paragraphs: [
        'A money-transfer and payment app for the Thailand market, with top-up and payment screens and a shared mobile/web codebase. The client is under NDA, so store listings and this write-up use a generic description instead of the product name.',
      ],
    },
    {
      heading: 'Localisation architecture',
      paragraphs: [
        'The app ships in several languages, and the strings live in Phrase Strings. Translations are managed in Phrase and synced into the repo, so no string is edited by hand in the app after the sync.',
        'The codebase is a Melos monorepo. Localisable text is split per feature module rather than one global ARB file: each module owns its own string set, which keeps a module\'s translations reviewable and mergeable on its own.',
        'Locale resolution and formatting (dates, currency, number formats) sit in a shared package the feature modules consume, so a new language only needs the Phrase sync plus the shared locale data.',
      ],
    },
    {
      heading: 'QA and device testing',
      paragraphs: [
        'My part was mostly quality work on the localisation and release path: regression passes over every supported locale, and layout checks for the languages whose strings run longer than the source language.',
        'Device coverage runs through Firebase Test Lab: the build is uploaded and executed on a matrix of real devices and OS versions, and the failing runs are triaged from the Test Lab reports before a release goes out.',
        'Payment and top-up flows get the deepest pass, since a mistranslated amount or currency label there is a money bug, not a cosmetic one.',
      ],
    },
    {
      heading: 'Other work in the same codebase',
      paragraphs: [
        'Alongside the localisation and QA work I built the UI layer for the top-up and payment screens from the team\'s designs, with Riverpod state handling, and took part in code reviews and release-sensitive debugging in the shared Melos workspace.',
      ],
    },
  ],
  proof: [],
}
