import type { CaseStudy } from '@/domain/types'

export const realestateLegalRagCase: CaseStudy = {
  projectId: 'realestate-legal-rag',
  lead: 'A RAG chatbot that helps real-estate brokers look up legal documents, planning records, project files and price policy before they answer customers.',
  stack: ['Python', 'Next.js', 'pgvector', 'RAG'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Status', value: 'Builds and typechecks' },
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
        'The PostgreSQL schema and docker-compose file include pgvector.',
      ],
    },
    {
      heading: 'Evaluation',
      paragraphs: [
        'The eval folder holds a golden set and a run_eval.py script.',
      ],
    },
    {
      heading: 'Stack',
      paragraphs: [
        'The Python API sits beside a Next.js workspace and a PostgreSQL schema. The README records a successful build and typecheck.',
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
