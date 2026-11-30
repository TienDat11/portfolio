import type { CaseStudy } from '@/domain/types'

export const roomRentalCase: CaseStudy = {
  projectId: 'room-rental',
  lead: 'Room Rental Management is a full-stack platform for rental management, built as a personal project with a Django REST Framework API, a React frontend and PostgreSQL.',
  stack: ['Django', 'Django REST Framework', 'React', 'Vite', 'PostgreSQL', 'GitHub Actions', 'Render', 'Vercel'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Status', value: 'Frontend live on Vercel' },
  ],
  sections: [
    {
      heading: 'Stack and layout',
      paragraphs: [
        'The backend requirements pin Django and Django REST Framework. The frontend is a Vite app with a Vercel configuration, and a Render blueprint covers the backend.',
        'The repository includes a GitHub Actions workflow.',
      ],
    },
    {
      heading: 'Deployment',
      paragraphs: [
        'The frontend is live on Vercel. The backend deployment config is in the repository as a Render blueprint.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 30 commits, all from my GitHub identities, between 28 April and 2 May 2026.',
      ],
    },
  ],
  proof: [
    {
      value: '30 of 30',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/room-rental-management-system',
    },
  ],
}
