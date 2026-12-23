import type { CaseStudy } from '@/domain/types'

export const channelpilotCase: CaseStudy = {
  projectId: 'channelpilot',
  lead: 'ChannelPilot answers viewer messages and comments for a video channel. It quotes the video transcript, calls tools through an MCP server, and lets plain code decide whether a reply may carry an affiliate link.',
  stack: ['Python', 'FastAPI', 'PostgreSQL 18', 'pgvector', 'Redis 8', 'MCP', 'Next.js 16', 'Docker'],
  meta: [
    { label: 'Repository', value: 'Not published yet' },
    { label: 'Status', value: 'Runs locally, simulated webhooks' },
  ],
  sections: [
    {
      heading: 'From webhook to reply',
      paragraphs: [
        'A message enters through a POST webhook for Messenger or TikTok. The handler verifies the HMAC signature on the raw body before it parses any JSON, so a bad signature is answered with 401 and nothing is written.',
        'Storing the event is one transaction of three statements: make sure the conversation exists, insert the inbound event with ON CONFLICT DO NOTHING on the channel and external event id, and touch the conversation only when the event was new. A retry from the platform therefore collapses into a duplicate and never resets the per-conversation counter.',
        'Before any model work, the run takes a Redis lock keyed to the conversation and waits up to five seconds for it. The reply cycle, agent call, policy decision and outbox insert, happens under that lock, which keeps two messages from one viewer from being processed side by side.',
      ],
    },
    {
      heading: 'Retrieval and MCP tools',
      paragraphs: [
        'Transcript search runs as two queries, PostgreSQL Full-Text Search over unaccented Vietnamese text and a pgvector cosine search, fused by Reciprocal Rank Fusion; neither list is trusted on its own.',
        'The agent does not reach into the database. It calls an independent MCP tools server over streamable HTTP, which offers four tools: search_video_knowledge, get_video, match_affiliate and create_handoff. That server reads only the videos, chunks and affiliate product tables and writes only handoff records, so a runaway tool call cannot touch the reply pipeline.',
      ],
    },
    {
      heading: 'Why code adds the link, not the model',
      paragraphs: [
        'After the agent loop, a policy function owns the outbound text. It strips any URL the model wrote, records why, and only then decides about the link.',
        'A link is attached when plain checks pass: the platform reply window has not expired, the consecutive-message cap for TikTok is not hit, the channel is not a public comment thread, the product was verified by the channel owner, its marketing period has not ended, and no affiliate link went to this conversation in the last 24 hours. Otherwise the reply sends without a link or is blocked with the reason stored.',
        "The reply also carries a fixed line saying it came from an automated assistant, added by code, and the label in front of the link is code-written too. The model can influence wording; it cannot produce the link.",
      ],
    },
    {
      heading: 'Replay dashboard',
      paragraphs: [
        'A Next.js admin UI has a replay page that lists inbound events and, for one event, walks the stages of its run: the inbound message, the tool calls with arguments and results, the policy decision with its reasons, and the outbox row with status and block reason. Latency and video timestamps are formatted for reading, and a demo-state parameter lets the page show loading, empty and error states on demand.',
      ],
    },
    {
      heading: 'What was measured',
      paragraphs: [
        'A 30-scenario local eval posts signed webhooks and polls for the resulting outbox row. With the stub LLM and the hash embedder it recorded 0 wrong links, 0 unlabelled links and 0 sends outside the platform window; two scenarios missed the expected tool set.',
        'Unit and integration tests on the local stack: 115 passed, leaving out the search test file and one MCP-down test, which need a different host setup. Eight browser end-to-end tests passed against the running app.',
        'A local k6 smoke test on the read paths (health, dashboard summary, conversations, products) with one uvicorn worker reached 245 req/s for a minute: 15001 requests, 0.00% failed, p95 4.87 ms. The dataset is a few dozen test conversations, so this is a floor check, not a throughput claim.',
      ],
    },
    {
      heading: 'Known limits',
      paragraphs: [
        'The eval ran with a stub LLM, so it proves the link policy and state machine behave; it says nothing about answer quality.',
        "Line coverage was 53.94%, below the project's own 85% gate in pyproject.toml, and the CI workflow has never run on GitHub because the repository has no remote.",
        "Recovery has gaps: the lock expires after 60 seconds and is not extended during a long run, an event that cannot get the lock within five seconds is marked failed and not retried, an event still in 'received' when the API restarts is not retried, and an outbox row that was never sent has no retry worker; the sender runs inline in the background task that handles the event.",
        'Everything was exercised on a small local dataset with simulated webhooks, never on real Facebook or TikTok accounts.',
      ],
    },
  ],
  shots: [
    {
      src: 'case/channelpilot/hero.webp',
      alt: 'ChannelPilot admin dashboard with the conversation list and the replay inspector',
      caption: 'The admin UI: conversation list, replay inspector and per-step latency. The interface is in Vietnamese and shows local test data produced with a stub LLM.',
      width: 1600,
      height: 900,
    },
    {
      src: 'case/channelpilot/replay.webp',
      alt: 'Replay page showing one inbound message passing the four pipeline stages',
      caption: 'Replay of one message: inbound, MCP and agent, policy decision, outbox. Vietnamese UI, local test data, stub LLM.',
      width: 1600,
      height: 900,
    },
    {
      src: 'case/channelpilot/policy.webp',
      alt: 'Agent draft next to the policy-cleaned reply with the labelled affiliate link',
      caption: 'Draft before policy versus stored outbox body: code added the bot disclosure and the labelled link. Vietnamese UI, local test data, stub LLM.',
      width: 1600,
      height: 900,
    },
  ],
  proof: [
    {
      value: '0 / 30',
      label: 'wrong affiliate links in stub-LLM eval cases',
      source: 'eval/results/latest.json, local run',
    },
    {
      value: '4.87 ms',
      label: 'p95 on read paths, local k6 smoke test',
      source: 'docs/perf.md, local run',
    },
    {
      value: '8 / 8',
      label: 'end-to-end browser tests passed locally',
      source: 'pytest tests/e2e',
    },
  ],
}
