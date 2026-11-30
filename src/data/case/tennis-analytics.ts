import type { CaseStudy } from '@/domain/types'

export const tennisCase: CaseStudy = {
  projectId: 'tennis-analytics',
  lead: 'A computer-vision pipeline for tennis match video. It detects players and the ball with YOLO models, and it finds the court keypoints with a PyTorch CNN.',
  stack: ['Python', 'YOLOv8', 'YOLOv5', 'PyTorch', 'OpenCV'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'History', value: 'One commit, 9 Apr 2026' },
    { label: 'Type', value: 'Personal project' },
  ],
  sections: [
    {
      heading: 'The problem',
      paragraphs: [
        'Match video does not record where the players and the ball are. The first step for any analysis is to get those positions out of the footage.',
      ],
    },
    {
      heading: 'What I built',
      paragraphs: [
        'Player detection with YOLOv8.',
        'Ball detection with a YOLO model fine-tuned for the ball. The YOLOv5 weights are hosted outside the repository and linked from the README.',
        'Court keypoint detection with a PyTorch CNN. The training notebook is in the repository.',
        'The repository also includes a mini-court module.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The README lists the three models and where their weights come from.',
        'The repository has one commit, so it shows the finished state, not the development history.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Measure detector accuracy on a set of labelled clips, and keep the numbers in the README.',
        'Pin the model weights with checksums, so a run can be reproduced.',
      ],
    },
  ],
  proof: [
    {
      value: '3',
      label: 'models in the pipeline: YOLOv8, YOLOv5 and the PyTorch keypoint CNN',
      source: 'README.md, lines 13, 14 and 22',
    },
  ],
}
