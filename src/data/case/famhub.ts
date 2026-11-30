import type { CaseStudy } from '@/domain/types'

export const famhubCase: CaseStudy = {
  projectId: 'famhub',
  lead: 'FamHub: Safe Zone Alerts is a family safety app. It tracks location in the background and sends a push notification when a family member enters or leaves a geofenced safe zone.',
  stack: ['Flutter', 'Geofencing', 'Push notifications'],
  meta: [
    { label: 'Repository', value: 'No public repository linked' },
    { label: 'Role', value: 'Worked on at Crosstechedu' },
  ],
  sections: [
    {
      heading: 'Product areas',
      paragraphs: [
        'Background location tracking, geofenced safe zones and push notifications when a family member enters or leaves one.',
      ],
    },
    {
      heading: 'My part',
      paragraphs: [
        'I worked on the app during my time at Crosstechedu.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'No repository is linked, and the store listing could not be confirmed, so this page shows no store link.',
      ],
    },
  ],
  proof: [],
}
