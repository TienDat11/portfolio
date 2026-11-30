import type { CaseStudy } from '@/domain/types'

export const kintaiCase: CaseStudy = {
  projectId: 'kintai',
  lead: 'Kintai is a full-stack HR system for attendance, leave and payroll, built with a Spring Boot backend and an Angular frontend.',
  stack: ['Java', 'Spring Boot', 'Angular', 'TypeScript', 'Flyway', 'Docker Compose'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Commits', value: '2 of 24 from my identities; the rest are dependency bumps' },
  ],
  sections: [
    {
      heading: 'Access control and audit',
      paragraphs: [
        'Role-based access roles are seeded by a Flyway migration. The backend also has an audit package for audit logging.',
      ],
    },
    {
      heading: 'Payroll',
      paragraphs: [
        'The backend includes a payroll package, which the backend README lists as part of the module layout.',
      ],
    },
    {
      heading: 'What this page does not claim',
      paragraphs: [
        'PDF reports and Google Sheets sync appear in the README, but I have not yet found code for them, so this page does not claim either. Attendance and leave workflows are not yet reviewed here.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'Git history shows 24 commits across all branches. Two are from my identities. The rest are dependency updates from a bot, so the feature history is not fully visible in this repository.',
      ],
    },
    {
      heading: 'Stack',
      paragraphs: [
        'The backend uses a Spring Boot parent in apps/backend/pom.xml and jjwt 0.12.6 for tokens. The frontend uses Angular ^20 and Docker Compose runs the local services.',
      ],
    },
  ],
  proof: [
    {
      value: '2 of 24',
      label: 'non-bot commits from my GitHub identities',
      source: 'GitHub history, TienDat11/kintai, all branches',
    },
  ],
}
