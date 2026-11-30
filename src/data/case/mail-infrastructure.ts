import type { CaseStudy } from '@/domain/types'

export const mailInfrastructureCase: CaseStudy = {
  projectId: 'mail-infrastructure',
  lead: 'Enterprise self-hosted mail is a deployment of Linagora Twake Mail on a Linux VPS. I worked on it during my time at Crosstechedu.',
  stack: ['Linagora Twake Mail', 'Linux VPS'],
  meta: [
    { label: 'Repository', value: 'No public git repository linked' },
    { label: 'Role', value: 'Worked on at Crosstechedu' },
  ],
  sections: [
    {
      heading: 'What exists',
      paragraphs: [
        'Backup folders for a Twake Mail VPS deployment exist, but no git repository for the deployment is linked.',
      ],
    },
  ],
  proof: [],
}
