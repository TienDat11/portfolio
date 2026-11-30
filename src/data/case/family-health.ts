import type { CaseStudy } from '@/domain/types'

export const familyHealthCase: CaseStudy = {
  projectId: 'family-health',
  lead: 'Family Health is a home-services marketplace app that connects customers with health and beauty technicians. I worked on it during my time as a mobile developer at HiveFive.',
  stack: ['Flutter', 'BLoC', 'Firebase'],
  meta: [
    { label: 'Repository', value: 'No public repository linked' },
    { label: 'Role', value: 'Worked on at HiveFive' },
  ],
  sections: [
    {
      heading: 'Product areas',
      paragraphs: [
        'The app covers booking with combos and vouchers, QR bank payments and a search for nearby technicians.',
      ],
    },
    {
      heading: 'My part',
      paragraphs: [
        'I worked on the Flutter app. HiveFive work also used Clean Architecture, Socket.IO, MapLibre GL and REST APIs.',
      ],
    },
  ],
  proof: [],
}
