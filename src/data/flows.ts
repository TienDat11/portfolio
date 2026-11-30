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
      { id: 'rag', label: 'Custom RAG framework', sub: 'LlamaIndex-style, self-built', detail: 'Self-built orchestration layer, similar in spirit to LlamaIndex, that runs the RAG pipeline.', col: 2, row: 0 },
      { id: 'lance', label: 'LanceDB', sub: 'Retrieval store', detail: 'Context is retrieved from the LanceDB store.', col: 3, row: 0 },
      { id: 'graph', label: 'GraphRAG', sub: 'Graph retrieval', detail: 'GraphRAG adds graph-based retrieval over the corpus.', col: 3, row: 1 },
      { id: 'answer', label: 'Answer', sub: 'Chatbot reply', detail: 'The chatbot returns the answer to the student.', col: 2, row: 1 },
    ],
    paths: [['q', 'api', 'rag', 'lance', 'graph', 'answer']],
    sources: ['UniGuide README: TienDat11/husc-admission-chat-enrollment', 'portfolio.ts: uniguide-ai-v2'],
  },
  {
    projectId: 'crosstechedu-crm',
    title: 'Crosstechedu (company system I worked on): CRM sync and real-estate RAG',
    note: 'Company-owned system. I mainly pushed code to its repository; Crosstechedu owns it.',
    stages: [
      { id: 'crm', label: 'Flutter Web CRM', sub: 'Kanban pipeline', detail: 'Apartment CRM front end in Flutter Web with a Kanban pipeline.', col: 0, row: 0 },
      { id: 'crmapi', label: 'FastAPI + RBAC', sub: 'Role-based access', detail: 'FastAPI enforces role-based access control.', col: 1, row: 0 },
      { id: 'pg', label: 'PostgreSQL', sub: 'CRM records', detail: 'CRM records are stored in PostgreSQL.', col: 2, row: 0 },
      { id: 'sheets', label: 'Google Sheets', sub: 'Two-way API sync', detail: 'Automatic two-way sync with Google Sheets through its API.', col: 3, row: 0 },
      { id: 'chat', label: 'Next.js 15 chat', sub: 'Real-estate assistant', detail: 'Real-estate assistant chat front end in Next.js 15.', col: 0, row: 1 },
      { id: 'guard', label: 'Input guard + routing', sub: 'Query rewrite', detail: 'Input guard, query rewrite and routing in the FastAPI query pipeline.', col: 1, row: 1 },
      { id: 'legs', label: 'RAG + SQL legs', sub: 'Price questions use SQL', detail: 'Parallel RAG and SQL legs; price and loan questions go through a constrained SQL builder.', col: 2, row: 1 },
      { id: 'answer', label: 'Cited answer', sub: 'Rerank, output guard', detail: 'Rerank, merge and output guard, then a cited answer is streamed back.', col: 3, row: 1 },
    ],
    paths: [
      ['crm', 'crmapi', 'pg', 'sheets'],
      ['chat', 'guard', 'legs', 'answer'],
    ],
    sources: ['portfolio.ts: crosstechedu-crm', 'CV: RAG assistant for real-estate legal and price search'],
  },
  {
    projectId: 'tennis-analytics',
    title: 'Tennis Match Analytics: video to court statistics',
    stages: [
      { id: 'frames', label: 'Match video', sub: 'Frame by frame', detail: 'Match footage is processed frame by frame.', col: 0, row: 0 },
      { id: 'players', label: 'YOLOv8 players', sub: 'Player detection', detail: 'YOLOv8 detects the players in each frame.', col: 1, row: 0 },
      { id: 'ball', label: 'YOLOv5 ball', sub: 'Custom-trained', detail: 'A custom-trained YOLOv5 model detects the tennis ball.', col: 2, row: 0 },
      { id: 'keypoints', label: 'Court keypoints', sub: 'PyTorch CNN', detail: 'A PyTorch CNN extracts the court keypoints.', col: 1, row: 1 },
      { id: 'homography', label: 'Homography', sub: 'Camera to mini-court', detail: 'A homography maps camera coordinates onto a mini-court.', col: 2, row: 1 },
      { id: 'stats', label: 'Speed & trajectory', sub: 'Live statistics', detail: 'Shot speed, trajectory and live speed statistics are computed.', col: 3, row: 1 },
      { id: 'export', label: 'Exported results', sub: 'Analytics output', detail: 'Shot speed and trajectory analytics are exported.', col: 3, row: 0 },
    ],
    paths: [
      ['frames', 'players', 'ball', 'homography', 'stats', 'export'],
      ['keypoints', 'homography'],
    ],
    sources: ['portfolio.ts: tennis-analytics', 'GitHub README: TienDat11/tennis-analysis', 'CV: Tennis Match Analytics'],
  },
  {
    projectId: 'facefind',
    title: 'FaceFind: event photos to selfie search',
    stages: [
      { id: 'photos', label: 'Event photos', sub: 'Google Drive folder', detail: 'Photos from an event Google Drive folder are indexed.', col: 0, row: 0 },
      { id: 'detect', label: 'YuNet detection', sub: 'Face detection', detail: 'YuNet detects faces in each photo.', col: 1, row: 0 },
      { id: 'embed', label: 'AuraFace 512-D', sub: 'Face embeddings', detail: 'AuraFace produces 512-dimensional face embeddings.', col: 2, row: 0 },
      { id: 'index', label: 'Embedding index', sub: 'Stored for search', detail: 'The embeddings are stored so photos can be searched.', col: 3, row: 0 },
      { id: 'search', label: 'Selfie search', sub: 'Cosine similarity', detail: 'A guest selfie is compared by cosine similarity.', col: 3, row: 1 },
      { id: 'matches', label: 'Matching photos', sub: 'Above threshold', detail: 'Photos above the similarity threshold are returned.', col: 2, row: 1 },
    ],
    paths: [['photos', 'detect', 'embed', 'index', 'search', 'matches']],
    sources: ['portfolio.ts: facefind', 'CV: FaceFind (Python / FastAPI, Docker and Caddy)'],
  },
]

export function flowFor(projectId: string): FlowSpec | undefined {
  return flows.find((f) => f.projectId === projectId)
}
