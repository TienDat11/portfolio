import type { CaseStudy } from '@/domain/types'

export const facefindCase: CaseStudy = {
  projectId: 'facefind',
  lead: "FaceFind is a face recognition and photo retrieval product that finds the photos of a guest in an event gallery from a selfie.",
  stack: ['Python', 'YuNet', 'AuraFace', 'FastAPI', 'Docker'],
  meta: [{ label: 'Code', value: 'No public repository' }],
  sections: [
    {
      heading: 'What I worked on',
      paragraphs: [
        'FaceFind finds the photos of a guest in an event gallery from a selfie. The service is written in Python and FastAPI.',
      ],
    },
  ],
  proof: [],
}
