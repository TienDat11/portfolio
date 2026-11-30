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
    {
      heading: 'Scope',
      paragraphs: [
        'The Docker, Nginx, HTTPS and CI/CD parts from the project description are not yet confirmed by files, so this page does not claim them.',
      ],
    },
    {
      heading: 'Next step',
      paragraphs: [
        'A sanitised configuration listing or the infrastructure repository would let this page show the setup.',
      ],
    },
  ],
  proof: [],
}
