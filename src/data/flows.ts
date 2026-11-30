import type { FlowSpec } from '@/domain/types'

// Simplified architecture for the flow figures. Every stage must trace to a real fact in
// portfolio.ts, the CV, or the project README. Add a stage only when the source says it.
// To add a figure: append a FlowSpec with a projectId that exists in portfolio.ts.
// paths = ordered stage ids; each path gets its own animated packet.

export const HERO_FLOW_ID = 'uniguide-ai-v2'

export const flows: FlowSpec[] = [
  {
    projectId: 'uniguide-ai-v2',
    title: 'UniGuide AI v2: query path',
    note: 'Retrieval over LanceDB and GraphRAG, inside a self-built RAG framework.',
    stages: [
      { id: 'q', label: 'User question', sub: 'React SPA chat', detail: 'A student asks a question in the React chat UI.', col: 0, row: 0 },
      { id: 'api', label: 'FastAPI', sub: 'Backend service', detail: 'The FastAPI backend (rag2025) receives the request.', col: 1, row: 0 },
      { id: 'rag', label: 'RAG framework', sub: 'Self-built', detail: 'Self-built orchestration layer that runs the RAG pipeline.', col: 2, row: 0 },
      { id: 'lance', label: 'LanceDB', sub: 'Retrieval store', detail: 'Context is retrieved from the LanceDB store.', col: 3, row: 0 },
      { id: 'graph', label: 'GraphRAG', sub: 'Graph retrieval', detail: 'GraphRAG adds graph-based retrieval over the corpus.', col: 3, row: 1 },
      { id: 'answer', label: 'Answer', sub: 'Chatbot reply', detail: 'The chatbot returns the answer to the student.', col: 2, row: 1 },
    ],
    paths: [['q', 'api', 'rag', 'lance', 'graph', 'answer']],
    sources: ['UniGuide README: TienDat11/husc-admission-chat-enrollment', 'portfolio.ts: uniguide-ai-v2'],
  },
  {
    projectId: 'tennis-analytics',
    title: 'Tennis Match Analytics: video to court statistics',
    stages: [
      { id: 'frames', label: 'Match video', sub: 'Frame by frame', detail: 'Match footage is processed frame by frame.', col: 0, row: 0 },
      { id: 'players', label: 'YOLOv8 players', sub: 'Player detection', detail: 'YOLOv8 detects the players in each frame.', col: 1, row: 0 },
      { id: 'ball', label: 'YOLOv5 ball', sub: 'Fine-tuned for the ball', detail: 'A YOLOv5 model fine-tuned for the ball detects the tennis ball.', col: 2, row: 0 },
      { id: 'keypoints', label: 'Court keypoints', sub: 'PyTorch CNN', detail: 'A PyTorch CNN extracts the court keypoints.', col: 1, row: 1 },
      { id: 'minicourt', label: 'Mini-court module', sub: 'In the repository', detail: 'The repository includes a mini-court module.', col: 2, row: 1 },
    ],
    paths: [
      ['frames', 'players', 'ball'],
      ['frames', 'keypoints', 'minicourt'],
    ],
    sources: ['portfolio.ts: tennis-analytics', 'GitHub README: TienDat11/tennis-analysis', 'CV: Tennis Match Analytics'],
  },
]

export function flowFor(projectId: string): FlowSpec | undefined {
  return flows.find((f) => f.projectId === projectId)
}
