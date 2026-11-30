import type { CaseStudy } from '@/domain/types'

export const huecItChatbotCase: CaseStudy = {
  projectId: 'huec-it-chatbot',
  lead: 'HueCIT Chatbot RAG is a support assistant for internal software. It answers how-to questions from internal user guides and reads error screenshots to suggest fixes.',
  stack: ['Python', 'RAG', 'sentence-transformers', 'rank-bm25', 'scikit-learn', 'pytest'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Team', value: 'Two people over eight weeks, per the README' },
  ],
  sections: [
    {
      heading: 'Document Q&A',
      paragraphs: [
        'A RAG pipeline answers questions over the internal user guides. Its dependencies include sentence-transformers, rank-bm25 and scikit-learn.',
      ],
    },
    {
      heading: 'Error screenshots',
      paragraphs: [
        'The README describes error-screenshot analysis that suggests fixes. This page does not quote a measured accuracy for it.',
      ],
    },
    {
      heading: 'Evidence and limits',
      paragraphs: [
        'The repository has 19 commits from my identities, all between 28 April and 2 May 2026. The team size and eight-week timeline come from the README and are not confirmed by the git history.',
      ],
    },
    {
      heading: 'Stack',
      paragraphs: [
        'requirements.txt lists sentence-transformers, rank-bm25, tiktoken and scikit-learn. The repository also includes a pyproject.toml and pytest and pre-commit workflows.',
      ],
    },
  ],
  proof: [
    {
      value: '19 of 19',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/huecit-chatbot-rag',
    },
  ],
}
