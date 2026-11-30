import type { CaseStudy } from '@/domain/types'

export const maestroCase: CaseStudy = {
  projectId: 'maestro',
  lead: 'Maestro is an orchestration harness for Claude Code. An Opus commander stays in the main session and hands execution to Sonnet and Haiku subagents.',
  stack: ['Claude Code', 'Node.js', 'Subagents'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Dependencies', value: 'None; zero-dependency Node CLI' },
  ],
  sections: [
    {
      heading: 'How it routes work',
      paragraphs: [
        'Routing, sensors, state and memory run in one Node CLI with no dependencies. The Opus commander delegates to Sonnet and Haiku subagents.',
      ],
    },
    {
      heading: 'Skill base',
      paragraphs: [
        'The harness wraps the ECC skill set into guides and sensors.',
      ],
    },
    {
      heading: 'What I would change',
      paragraphs: [
        'Align the version labels. The README says v5.1 while package.json says 1.0.0.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 65 commits from my identities, from 19 June to 5 August 2026.',
      ],
    },
    {
      heading: 'Token use',
      paragraphs: [
        'The README reports a 60% token reduction against v5.0. The repository has no benchmark for that figure, so this page does not quote it.',
      ],
    },
  ],
  proof: [
    {
      value: '65 of 65',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/maestro',
    },
  ],
}
