import type { CaseStudy } from '@/domain/types'

export const gplx600Case: CaseStudy = {
  projectId: 'gplx-600',
  lead: 'GPLX 600 is a driving license exam prep app in Flutter. It has a question bank, localization and build flavors for development, staging and production.',
  stack: ['Flutter', 'Dart', 'AdMob'],
  meta: [
    { label: 'Repository', value: 'Organization repository, not in my GitHub account' },
    { label: 'Role', value: 'Worked on at Crosstechedu' },
  ],
  sections: [
    {
      heading: 'Build setup',
      paragraphs: [
        'Three build flavors (dev, staging and production) are set up in the Android Gradle file, with environment JSON files in lib/env.',
      ],
    },
    {
      heading: 'Localization and ads',
      paragraphs: [
        'The app includes ARB files for English, Japanese and Vietnamese, and uses google_mobile_ads for AdMob.',
      ],
    },
    {
      heading: 'Testing',
      paragraphs: [
        'The repository has integration_test and test folders.',
      ],
    },
    {
      heading: 'Stack',
      paragraphs: [
        'The Flutter app is at version 2.0.0+10 and uses intl for formatting. Question data is stored as JSON assets across 19 files.',
      ],
    },
  ],
  proof: [
    {
      value: '3 build flavors',
      label: 'dev, staging and production, set up in Gradle',
      source: 'Android build configuration, GPLX 600 repository',
    },
  ],
}
