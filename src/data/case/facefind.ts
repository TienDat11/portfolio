import type { CaseStudy } from '@/domain/types'

export const facefindCase: CaseStudy = {
  projectId: 'facefind',
  lead: "A FastAPI service that finds a guest's photos in an event gallery. It detects faces, stores an embedding for each one, and matches a selfie by cosine similarity.",
  stack: ['Python', 'YuNet', 'AuraFace', 'FastAPI', 'Docker'],
  meta: [{ label: 'Code', value: 'Not linked on this page' }],
  sections: [
    {
      heading: 'The problem',
      paragraphs: [
        'Guests want their own photos from an event gallery without scrolling through all of it.',
      ],
    },
    {
      heading: 'What I built',
      paragraphs: [
        'Face detection with YuNet across the gallery.',
        'One AuraFace embedding stored for each detected face.',
        'A selfie is compared with the stored embeddings by cosine similarity. Photos above a threshold are returned.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'A product write-up for FaceFind exists. It is not linked from this page yet.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Measure matching quality on a labelled gallery, and report precision at the chosen threshold.',
      ],
    },
  ],
  proof: [],
}
