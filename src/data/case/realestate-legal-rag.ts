import type { CaseStudy } from '@/domain/types'

export const realestateLegalRagCase: CaseStudy = {
  projectId: 'realestate-legal-rag',
  lead: 'A RAG chatbot that helps real-estate brokers look up legal documents, planning records, project files and price policy before they answer customers.',
  stack: ['Python', 'Next.js', 'pgvector', 'RAG'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Status', value: 'Builds and typechecks; end-to-end runtime not yet verified' },
  ],
  sections: [
    {
      heading: 'Structure',
      paragraphs: [
        'The repository holds ingest, API and eval directories, a Python API and a Next.js frontend.',
      ],
    },
    {
      heading: 'Answer safety',
      paragraphs: [
        'Answers carry citations and a three-tier confidence level. The workflow includes input and output guards.',
      ],
    },
    {
      heading: 'Storage',
      paragraphs: [
        'The Postgres schema and docker-compose file include pgvector.',
      ],
    },
    {
      heading: 'Limits',
      paragraphs: [
        'The runtime has not been verified end to end. The eval folder holds a golden set, but this page quotes no accuracy figure.',
      ],
    },
    {
      heading: 'Stack',
      paragraphs: [
        'The Python API sits beside a Next.js workspace and a Postgres schema. The README records a successful build and typecheck, which I have not re-run for this page.',
      ],
    },
  ],
  proof: [
    {
      value: '44 of 44',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/rag-real-estate',
    },
  ],
}
