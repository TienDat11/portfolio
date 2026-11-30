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
        "An admissions chatbot has to answer from the university's own rules, not from a general model's memory. A wrong answer about a deadline or a requirement costs the applicant time, so the system retrieves the source text first and answers only from what it finds.",
      ],
    },
    {
      heading: 'What I built',
      paragraphs: [
        'The retrieval layer is a GraphRAG retriever over LanceDB. The ingest and retrieval classes are my own code, so chunking, graph linking and ranking can all be changed in one place.',
        'The orchestration layer is a small RAG framework I wrote for this pipeline. I started on LangGraph and Qdrant, then rebuilt the pipeline myself on LanceDB and GraphRAG to learn how each stage works.',
        'The API is FastAPI, packaged with Docker Compose. Redis sits in the settings and admin session code.',
      ],
    },
    {
      heading: 'How a question flows',
      paragraphs: [
        'A student question reaches the FastAPI endpoint and passes through the RAG pipeline. The pipeline retrieves context from LanceDB and from the GraphRAG graph, then returns the answer to the chat.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository is public on GitHub. Its main branch has 317 commits, and 179 of them are from my GitHub identities.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Run the evaluation in CI on every change and keep the results in the repository, so every accuracy figure traces back to a run.',
        'Give Redis one clear job, such as passing work between pipeline stages, and make that path the default.',
      ],
    },
  ],
  proof: [],
}
