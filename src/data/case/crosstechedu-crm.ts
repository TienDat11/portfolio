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
        'The sync had to keep the spreadsheet and the CRM records consistent, so a change in either place showed up in both.',
      ],
    },
    {
      heading: 'What I did',
      paragraphs: [
        'I worked on the CRM code, mainly by pushing changes to its repository.',
        'I also contributed to the company real-estate chatbot, a Next.js 15 app with a source-cited RAG chat on a FastAPI backend.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The CRM is company work with no public repository, so this page covers my part of it, not the whole product.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Keep the role checks in one place, so the board and the API enforce the same rules.',
        'Test the sync against both sides with the same fixtures, so a conflict shows up in CI rather than in the spreadsheet.',
      ],
    },
  ],
  proof: [],
}
