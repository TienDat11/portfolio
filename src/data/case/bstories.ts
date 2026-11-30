import type { CaseStudy } from '@/domain/types'

export const bstoriesCase: CaseStudy = {
  projectId: 'bstories',
  lead: 'BStories is a Flutter mobile app built with BLoC, Socket.IO and Firebase Cloud Messaging for push notifications.',
  stack: ['Flutter', 'Dart', 'BLoC', 'Socket.IO', 'Firebase Cloud Messaging'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Commits', value: '8 of 8 from my GitHub identities' },
  ],
  sections: [
    {
      heading: 'State and realtime',
      paragraphs: [
        'BLoC manages state in the app, and Socket.IO handles realtime updates. Both are declared in the Flutter dependencies.',
      ],
    },
    {
      heading: 'Notifications',
      paragraphs: [
        'Firebase Cloud Messaging delivers push notifications. The dependency is declared in pubspec.yaml.',
      ],
    },
    {
      heading: 'Timeline',
      paragraphs: [
        'The repository history starts on 8 September 2025. The project brief mentions a July 2025 start, but no July commit is in this repository, so this page does not claim one.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 8 commits from my identities, all between 8 and 19 September 2025.',
      ],
    },
    {
      heading: 'Dependencies',
      paragraphs: [
        'The Flutter app declares its dependencies in pubspec.yaml. The Firebase Cloud Messaging entry is at line 51, and the state layer uses flutter_bloc.',
      ],
    },
  ],
  proof: [
    {
      value: '8 of 8',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/b-stories',
    },
  ],
}
