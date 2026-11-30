import type { CaseStudy } from '@/domain/types'

export const connectCarBookingCase: CaseStudy = {
  projectId: 'connect-car-booking',
  lead: 'Connect Car Booking is a ride-hailing app with separate driver and passenger apps. I worked on it at HiveFive, from September 2024 to February 2026.',
  stack: ['Flutter', 'BLoC', 'GetIt', 'Socket.IO', 'MapLibre GL', 'Firebase'],
  meta: [
    { label: 'Repository', value: 'No public repository linked' },
    { label: 'Role', value: 'Worked on at HiveFive' },
  ],
  sections: [
    {
      heading: 'Product areas',
      paragraphs: [
        'The apps show live route polylines on MapLibre GL with GPS updates, send trip updates over Socket.IO, and support driver-passenger chat with FCM notifications.',
      ],
    },
    {
      heading: 'My part',
      paragraphs: [
        'I worked on the Flutter apps, which use BLoC for state management and GetIt for dependency injection.',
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
