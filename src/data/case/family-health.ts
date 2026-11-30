import type { CaseStudy } from '@/domain/types'

export const familyHealthCase: CaseStudy = {
  projectId: 'family-health',
  lead: 'Family Health is a home-services marketplace app that connects customers with health and beauty technicians. I worked on it during my time as a mobile developer at HiveFive, from September 2024 to February 2026.',
  stack: ['Flutter', 'BLoC', 'Firebase'],
  meta: [
    { label: 'Repository', value: 'No public repository linked' },
    { label: 'Role', value: 'Worked on at HiveFive' },
  ],
  sections: [
    {
      heading: 'Product areas',
      paragraphs: [
        'The app covers booking with combos and vouchers, QR bank payments and a search for nearby technicians. These areas come from the project description.',
      ],
    },
    {
      heading: 'My part',
      paragraphs: [
        'I worked on the Flutter app. HiveFive work also used Clean Architecture, Socket.IO, MapLibre GL and REST APIs.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'No repository or store listing is linked for this project yet, so this page does not quote a store link or a usage figure.',
      ],
    },
  ],
  proof: [],
}
