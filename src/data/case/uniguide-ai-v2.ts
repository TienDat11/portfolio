import type { CaseStudy } from '@/domain/types'

export const uniguideCase: CaseStudy = {
  projectId: 'uniguide-ai-v2',
  lead: 'UniGuide is an admissions chatbot for HUSC. The backend is FastAPI. Retrieval runs GraphRAG over LanceDB, inside a RAG pipeline I wrote myself.',
  stack: ['Python', 'FastAPI', 'Custom RAG framework', 'LanceDB', 'GraphRAG', 'Redis', 'Docker'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Commits on main', value: '179 of 317 from my GitHub identities' },
  ],
  sections: [
    {
      heading: 'The problem',
      paragraphs: [
        "An admissions chatbot has to answer from the university's own rules, not from a general model's memory. A wrong answer about a deadline or a requirement costs the applicant time.",
      ],
    },
    {
      heading: 'What I built',
      paragraphs: [
        'The retrieval layer is a GraphRAG retriever over LanceDB. The ingest and retrieval classes are my own code.',
        'The repository has no pgvector and no LangGraph. Vector search is handled by LanceDB.',
        'The API is FastAPI, run with Docker Compose. Redis is wired into the settings and the admin session code.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository is public on GitHub. The main branch has 317 commits. 179 are under my identities. The other 138 come from a deployment account, and I do not count them.',
        'No accuracy number is quoted on this page until an evaluation run produces one that I can point to.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Run the evaluation in CI on every change and keep the results in the repository. Quote an accuracy figure only from that run.',
        'Give Redis one clear job. It is wired in, but the asynchronous stage design is not in the code yet.',
      ],
    },
  ],
  proof: [
    {
      value: '179 of 317',
      label: 'commits on main from my GitHub identities',
      source: 'GitHub history, husc-admission-chat-enrollment, main branch',
    },
  ],
}
