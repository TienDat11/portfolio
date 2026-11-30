import type { CaseStudy } from '@/domain/types'

export const ompHarnessCase: CaseStudy = {
  projectId: 'omp-harness',
  lead: 'omp-harness-plugin adds guardrails and memory to the omp coding agent. It adds no agent runtime of its own.',
  stack: ['TypeScript', 'Node.js', 'Zero-Mem'],
  meta: [
    { label: 'Repository', value: 'Public on GitHub' },
    { label: 'Compatibility', value: 'Tested on omp 18.12 to 18.17' },
  ],
  sections: [
    {
      heading: 'Guardrails',
      paragraphs: [
        'A deterministic tool policy and a read-budget guard limit what the agent does and reads in a session.',
      ],
    },
    {
      heading: 'Memory and telemetry',
      paragraphs: [
        'Each project gets its own Zero-Mem memory, and the plugin records session telemetry.',
      ],
    },
    {
      heading: 'Learning',
      paragraphs: [
        'Learning from structured task outcomes is gated.',
      ],
    },
    {
      heading: 'Evidence',
      paragraphs: [
        'The repository has 50 commits from my identities, from 7 to 17 November 2026, and includes a tests folder.',
      ],
    },
    {
      heading: 'Compatibility',
      paragraphs: [
        'The README states compatibility with omp 18.12.6 or later and lists five tested versions. The package declares Node 24 or later as its engine.',
      ],
    },
  ],
  proof: [
    {
      value: '50 of 50',
      label: 'commits from my GitHub identities',
      source: 'GitHub history, TienDat11/omp-harness-plugin',
    },
  ],
}
