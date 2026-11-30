import type { CaseStudy } from '@/domain/types'

export const crosstechedCase: CaseStudy = {
  projectId: 'crosstechedu-crm',
  lead: 'An apartment-management CRM at Crosstechedu. It is a company system that I worked on; the company runs it.',
  stack: ['Flutter Web', 'FastAPI', 'PostgreSQL', 'Google Sheets API', 'RBAC', 'Docker'],
  meta: [
    { label: 'Employer', value: 'Crosstechedu' },
    { label: 'Period', value: 'Jan 2026 to present' },
    { label: 'Code', value: 'Company repository, no public link' },
  ],
  sections: [
    {
      heading: 'What I worked on',
      paragraphs: [
        'I worked on this system as a Crosstechedu employee. The stack is Flutter Web, FastAPI and PostgreSQL, with Google Sheets API sync and role-based access control.',
      ],
    },
  ],
  proof: [],
}
