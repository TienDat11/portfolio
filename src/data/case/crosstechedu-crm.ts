import type { CaseStudy } from '@/domain/types'

export const crosstechedCase: CaseStudy = {
  projectId: 'crosstechedu-crm',
  lead: 'A company apartment-management CRM at Crosstechedu. I worked on it. Crosstechedu owns the system, so this page covers my part, not the whole product.',
  stack: ['Flutter Web', 'FastAPI', 'PostgreSQL', 'Google Sheets API', 'RBAC', 'Docker', 'Next.js 15'],
  meta: [
    { label: 'Employer', value: 'Crosstechedu' },
    { label: 'Period', value: 'Jan 2026 to present' },
    { label: 'Code', value: 'Company repository, no public link' },
  ],
  sections: [
    {
      heading: 'The problem',
      paragraphs: [
        'The CRM needed a Kanban pipeline, role-based access control (RBAC) and two-way sync with Google Sheets.',
      ],
    },
    {
      heading: 'What I did',
      paragraphs: [
        'I mainly pushed code to the CRM repository.',
        'I also contributed to the company real-estate chatbot, a Next.js 15 app with a source-cited RAG chat on a FastAPI backend.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'No repository for the CRM is linked. The CRM is company work, and none was found under my GitHub account.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Keep the role checks in one place, so the board and the API enforce the same rules.',
      ],
    },
  ],
  proof: [],
}
