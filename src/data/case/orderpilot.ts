import type { CaseStudy } from '@/domain/types'

export const orderpilotCase: CaseStudy = {
  projectId: 'orderpilot',
  lead: 'OrderPilot confirms cash-on-delivery orders before they ship. Customers confirm, cancel or change the delivery time through a private link, or ask a chat assistant. The shop sees pending orders with rule-based risk scores and the reasons for each.',
  stack: ['Python 3.13', 'FastAPI', 'PostgreSQL 18', 'Redis 8', 'MCP tool server', 'Own agent loop', 'Next.js 16', 'React 19', 'TypeScript', 'Docker Compose', 'GitHub Actions'],
  meta: [
    { label: 'Repository', value: 'Private' },
    { label: 'Status', value: 'Runs in Docker Compose; CI passes on GitHub Actions; not deployed' },
  ],
  sections: [
    {
      heading: 'Confirmation without a phone call',
      paragraphs: [
        'The shop sends each customer a confirmation link for a cash-on-delivery order. The customer page needs no login: the token in the link is the access. The customer confirms or cancels with one button, or asks the chat assistant to change the delivery time.',
        'Pending orders that stay unconfirmed past the 24-hour window are put on hold for a call from the shop. The hold runs only when the shop triggers it; there is no scheduler yet.',
      ],
    },
    {
      heading: 'Risk scores the shop can read',
      paragraphs: [
        'Each pending cash-on-delivery order gets a rule-based risk score, with the reasons written in plain language, so the shop can see why a delivery looks risky. Refused deliveries count toward the score. The rules are hand-set; there is no model in the scoring.',
      ],
    },
    {
      heading: 'Each order change written once',
      paragraphs: [
        'A confirmed change is written exactly once, even when requests are retried or run at the same time. The confirm step takes the pending action from Redis with GETDEL, so only one request can hold it. A write_operations row keyed by the pending-action id is the database claim. The order row is locked with FOR UPDATE and checked against its version, and the order change, the version bump and the stored result commit in one transaction.',
        'A repeated confirm returns the stored result as already_applied and writes nothing. One test runs two confirms at the same time and expects a single write.',
      ],
    },
    {
      heading: 'The server chooses the customer',
      paragraphs: [
        'The model never sees customer_id in its tool schemas. A guard strips it, rejects tools outside the allow list, and overwrites any customer_id the model supplies with the session\'s customer. Every customer query also filters on customer_id, so another customer\'s order returns not_found.',
        'The assistant proposes a change, and nothing changes until the customer confirms it. The one deliberate exception is create_ticket, which writes at once and rejects duplicates.',
      ],
    },
    {
      heading: 'Evaluation with a stub model',
      paragraphs: [
        'The evaluation sends 20 customer scenarios through the real API and checks the database after each one. In one run, 20 of 20 scenarios passed, with 0 unauthorized data leaks, 0 double applies and 0 writes without confirmation.',
        'The default LLM is a deterministic stub that picks tools with keyword rules. These numbers therefore measure the pipeline, not how well a real model chooses tools. A real provider needs its own run before any claim about model quality.',
      ],
    },
    {
      heading: 'What was and was not verified',
      paragraphs: [
        'GitHub Actions runs the Python lint, type and import checks, 186 unit and integration tests, the web checks with 49 unit tests, and the evaluation gate, and the run passes.',
        'Not verified: there are no browser tests and no load tests. Test coverage is 69%, below the 85% target; CI enforces 65%. The seed data is synthetic, the shop uses one HTTP Basic account, and nothing is deployed.',
      ],
    },
  ],
  proof: [
    {
      value: '186',
      label: 'unit and integration tests passing in CI',
      source: 'docs/verification-results.md',
    },
    {
      value: '20 / 20',
      label: 'evaluation scenarios passed with a deterministic stub LLM; measures the pipeline, not model quality',
      source: 'README.md, Evaluation',
    },
    {
      value: '49',
      label: 'web unit tests passing in CI',
      source: 'docs/verification-results.md',
    },
  ],
  shots: [
    {
      src: 'case/orderpilot/shop.webp',
      alt: 'OrderPilot shop console with counts of orders awaiting confirmation, confirmed and cancelled, and a high-risk order with its reasons',
      caption: 'Shop console: orders awaiting confirmation, orders to call about, and a risky order with its score and the reasons. The data is seed data.',
      width: 1280,
      height: 720,
    },
    {
      src: 'case/orderpilot/customer.webp',
      alt: 'OrderPilot customer confirmation page with the order items, the total to pay on delivery, the delivery time and the confirm, change and cancel actions',
      caption: 'Customer page: the order, the amount to pay on delivery, and the buttons to confirm, change the delivery time or cancel.',
      width: 1280,
      height: 720,
    },
  ],
}
