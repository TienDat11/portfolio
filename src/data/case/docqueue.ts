import type { CaseStudy } from '@/domain/types'

export const docqueueCase: CaseStudy = {
  projectId: 'docqueue',
  lead: 'DocQueue is a document inbox for accounting offices. Customers upload monthly papers from a phone through one link, and a hand-written Redis queue extracts invoice data in the background.',
  stack: ['Python 3.13', 'FastAPI', 'PostgreSQL 18', 'Redis 8', 'Next.js 16', 'Docker Compose'],
  meta: [
    { label: 'Repository', value: 'Not published' },
    { label: 'Status', value: 'Runs on the host; Docker Compose not verified' },
  ],
  sections: [
    {
      heading: 'From upload to queue',
      paragraphs: [
        'Each month the office opens a period per customer and sends one link. The customer uploads PDFs from a phone without creating an account. The API stores the document and its job in Postgres, then pushes the job onto a Redis list with LPUSH.',
        'A worker claims a job with one Lua script that moves it to a processing list and takes a lease key with a TTL. The worker renews the lease every third of its period, so one missed heartbeat does not start a second run.',
      ],
    },
    {
      heading: 'A Redis queue written by hand',
      paragraphs: [
        'There is no Celery, RQ or arq. Claim, ack, fail, promote and reap are Lua scripts, so each state move happens in one Redis command. A job goes back to the queue only after its lease is missing on two consecutive scans, and each worker runs promote and reap in its own housekeeping loop, with no separate service.',
        'A failed attempt is retried after 2 * 2^(attempt-1) seconds, capped at 300 seconds, with plus or minus 20% jitter computed in Python; the resulting due time is the delayed-queue score in Redis. After five attempts the job moves to q:dlq and is marked dead, and the office can retry it by hand.',
      ],
    },
    {
      heading: 'Result recorded once, extractor may run twice',
      paragraphs: [
        'A job can run more than once after a crash, so delivery is at least once. Postgres makes the result land once: a conditional claim, an INSERT with ON CONFLICT (document_id) DO NOTHING, and a conditional finish.',
        'The extractor call itself is not protected and can still run twice. The default extractor is a regex stub; Ollama and Anthropic can be selected in the config, but only the stub has been run.',
      ],
    },
    {
      heading: 'Layer rules checked by import-linter',
      paragraphs: [
        'Three forbidden-import contracts keep core and domain free of infrastructure and web code, keep infra and worker away from the web layer, and keep the web layer away from database, Redis and LLM clients. The local lint-imports run reported 3 contracts kept and 0 broken.',
      ],
    },
    {
      heading: 'What was not verified',
      paragraphs: [
        'Docker Compose is not verified: docker compose up --build --wait was not run, because Docker was not on PATH in the verification pass. CI is not verified: the GitHub Actions workflow has not run. Load testing is not verified: the k6 smoke test in load/smoke.js has not been run, and there are no performance numbers. The chaos tests were skipped for lack of Docker.',
        'Extraction was tested only on synthetic invoices from one sample template. Real supplier layouts, scanned PDFs and multi-page tables are not measured, and OCR is out of scope. Office login is HTTP Basic with a single account. Queue counts on the board come from Redis and job history from Postgres, so the two can disagree.',
      ],
    },
  ],
  proof: [
    {
      value: '9 / 9',
      label: 'upload integration tests passed on the host',
      source: 'docs/verification-results.md, T7',
    },
    {
      value: '9 / 9',
      label: 'worker integration tests passed on the host',
      source: 'docs/verification-results.md, T8',
    },
    {
      value: '0',
      label: 'duplicate extractions in one host eval run with the stub extractor',
      source: 'docs/verification-results.md, T12',
    },
  ],
  shots: [
    {
      src: 'case/docqueue/hero.webp',
      alt: 'DocQueue monthly overview listing sample customers and the items each has submitted',
      caption: 'Monthly overview: how many items each customer has submitted for the period. The interface is in Vietnamese and the data is five sample customers.',
      width: 1440,
      height: 810,
    },
    {
      src: 'case/docqueue/queue.webp',
      alt: 'DocQueue job queue board with waiting, processing, done, retry-wait and dead columns',
      caption: 'Job queue board: waiting, processing, done, retry-wait and dead jobs. One PDF is dead after five attempts and can be retried by hand.',
      width: 1440,
      height: 810,
    },
    {
      src: 'case/docqueue/client.webp',
      alt: 'DocQueue client detail with an invoice flagged needs review and the reason',
      caption: 'Client detail: an invoice flagged "needs review", with the reason, so the office checks it before booking.',
      width: 1440,
      height: 810,
    },
  ],
}
