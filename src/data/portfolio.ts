import type { PortfolioData, ProjectLink } from '@/domain/types'

const RAG_FAITHFULNESS = '0.96 faithfulness (RAGAS, LLM-judged) on 86 evaluation questions'

const storeLinks = (playPackage: string, appStoreId: string): ProjectLink[] => [
  { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=' + playPackage, kind: 'store-play' },
  { label: 'App Store', url: 'https://apps.apple.com/vn/app/id' + appStoreId, kind: 'store-appstore' },
]

export const portfolioData: PortfolioData = {
  profile: {
    name: 'Ngô Đức Phan Tiến Đạt',
    title: 'Applied AI, Full-Stack & Mobile Engineer',
    tagline:
      '2.5+ years building production Multi-Agent RAG systems, FastAPI & Next.js enterprise platforms, and 5 Flutter apps.',
    ragFaithfulness: RAG_FAITHFULNESS,
    storeApps: '5 apps live on App Store + Google Play',
    location: 'Đà Nẵng, Vietnam',
    openTo: 'Open to HCMC, Hà Nội, Huế and Đà Nẵng',
    bio: 'Full-stack, Applied AI, and Mobile Engineer with 2.5 years of practical experience since starting at Rikkeisoft at the beginning of my 2nd year of university (Sep 2023). I take features from React, Next.js, TypeScript, and Flutter frontends through Python FastAPI / Django REST backends to PostgreSQL, pgvector, Redis, Docker, and Linux VPS deployments — with five Flutter apps I worked on and production Multi-Agent RAG systems.',
    email: 'ngothiendat258@gmail.com',
    github: 'TienDat11',
    githubUrl: 'https://github.com/TienDat11',
    cvs: {
      fullstack: `${import.meta.env.BASE_URL}CV_Ngo_Duc_Phan_Tien_Dat_Fullstack_Developer.pdf`,
      ai: `${import.meta.env.BASE_URL}CV_Ngo_Duc_Phan_Tien_Dat_AI_Engineer.pdf`,
      mobile: `${import.meta.env.BASE_URL}CV_Ngo_Duc_Phan_Tien_Dat_Mobile_Developer.pdf`,
    },
  },

  showcase: [
    {
      id: '01',
      label: 'Applied AI & RAG',
      headline: 'A custom RAG framework with an evaluation harness.',
      body: 'UniGuide AI v2 is a university admissions chatbot built on a self-built RAG framework, with retrieval over LanceDB and GraphRAG, and an evaluation harness.',
      stats: ['Self-built RAG', 'LanceDB · GraphRAG', 'FastAPI · Docker'],
    },
    {
      id: '02',
      label: 'Full-Stack CRM & Cloud',
      headline: 'Full-stack systems carried from pipeline to production.',
      body: 'An apartment CRM with Kanban, RBAC and Google Sheets sync, a Next.js 15 real-estate RAG assistant, and a self-hosted Twake Mail server I worked on.',
      stats: ['Google Sheets API sync', 'Next.js 15 · FastAPI', 'Linagora Twake Mail'],
    },
    {
      id: '03',
      label: '5 Flutter Mobile Apps',
      headline: 'Five Flutter mobile apps with BLoC state management.',
      body: 'Connect Car Booking, Family Health, HappyCo (Kho Mộc), FamHub and GPLX 600: Flutter apps I worked on during my roles at HiveFive and Crosstechedu.',
      stats: ['Flutter', 'BLoC', 'Socket.IO'],
    },
  ],

  skills: [
    {
      category: 'Applied AI & Data',
      items: [
        'Python',
        'FastAPI',
        'LangGraph',
        'pgvector',
        'Redis Streams',
        'YOLOv8',
        'PyTorch',
        'OpenCV',
      ],
    },
    {
      category: 'Web & Full-Stack',
      items: [
        'Next.js 15',
        'React',
        'TypeScript',
        'Flutter Web',
        'Django REST Framework',
        'PostgreSQL',
        'Google Sheets API',
        'RBAC',
      ],
    },
    {
      category: 'Mobile',
      items: [
        'Flutter',
        'Dart',
        'BLoC',
        'Clean Architecture',
        'Firebase',
        'Socket.IO',
        'MapLibre GL',
      ],
    },
    {
      category: 'Infrastructure & Practice',
      items: [
        'Docker',
        'Nginx',
        'Linux VPS',
        'HTTPS / TLS',
        'GitHub Actions',
        'Linagora Twake Mail',
        'Git',
        'Agile / Scrum',
      ],
    },
  ],

  projects: [
    {
      id: 'uniguide-ai-v2',
      title: 'UniGuide AI v2 — RAG Platform for University Admissions',
      track: 'ai',
      description:
        'Admissions chatbot for HUSC on a self-built RAG framework, with retrieval over LanceDB and GraphRAG.',
      outcome: `Admissions RAG for HUSC: ${RAG_FAITHFULNESS}.`,
      metric: 'Self-built RAG framework',
      tech: ['Python', 'FastAPI', 'Custom RAG framework', 'LanceDB', 'GraphRAG', 'Docker'],
      highlights: [
        'Self-built RAG framework orchestrates retrieval and generation',
        'Retrieval over LanceDB with GraphRAG',
        'Evaluation harness included in the project',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/husc-admission-chat-enrollment', kind: 'github' }],
      preview: {
        kind: 'terminal',
        lines: [
          '$ eval --suite admissions',
          '→ retrieval: LanceDB · GraphRAG',
        ],
      },
    },
    {
      id: 'ticketflow-edu',
      title: 'TicketFlow Edu — AI-Assisted Coursework Platform',
      track: 'ai',
      description:
        'University assignment platform: group task split with cross-confirmed evidence, two-pass AI draft grading with instructor approval per item, and an anonymized archive searchable per department.',
      outcome:
        'Hybrid BM25 + vector + RRF search: recall@5 1.0000 / MRR@10 0.9844 (p95 1.34 ms) on a 32-question eval set, 0 cross-department leaks on 24 probes; k6 load test at 378.88 req/s with 0.01% errors, p95 latency targets not yet met (documented).',
      metric: 'recall@5 1.0000 · MRR@10 0.9844',
      tech: ['Python', 'FastAPI', 'NestJS', 'Next.js', 'PostgreSQL', 'BM25 + Vector + RRF', 'k6', 'Docker'],
      highlights: [
        'Monorepo: NestJS API, Next.js web, FastAPI AI service, PostgreSQL 18, Docker Compose',
        'Two-pass AI draft grading with deterministic confidence rules; instructors approve each item',
        'Append-only audit log enforced by a DB trigger; If-Match concurrency; content-hash duplicate blocking',
        'AI grading provider is a stub by default (optional local Ollama); dev-login auth; runs locally only',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/ticket-edu', kind: 'github' }],
      preview: {
        kind: 'terminal',
        lines: [
          '$ eval --suite archive-search',
          'hybrid  recall@5 1.0000  MRR@10 0.9844',
          'leak_count 0 on 24 probes',
        ],
      },
    },
    {
      id: 'channelpilot',
      title: 'ChannelPilot: Customer-Reply Agent for Video Channels',
      track: 'ai',
      description:
        'Agent that answers viewer messages from video transcripts, calls tools over MCP, and adds only labelled, verified links.',
      outcome:
        'On a 30-case local eval with a stub LLM and hash embedder: 0 wrong links, 0 unlabelled links, 0 sends outside the platform window. Local k6 read-path smoke test: p95 4.87 ms at 245 req/s, 1 worker.',
      metric: '0 wrong links on 30 stub-LLM cases',
      tech: ['Python', 'FastAPI', 'PostgreSQL 18', 'pgvector', 'Redis 8', 'MCP', 'Next.js 16', 'Docker'],
      highlights: [
        'Signed webhooks with dedupe, per-conversation Redis lock, and an outbox with a unique idempotency key',
        'Hybrid Full-Text + pgvector retrieval merged with RRF, served by a separate MCP tools server',
        'Policy code, not the LLM, strips model-written URLs and attaches the labelled affiliate link',
        'Runs locally with simulated webhooks; not connected to real Facebook or TikTok accounts, not in production',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Webhook', 'Agent loop', 'MCP tools', 'Policy', 'Outbox'] },
    },
    {
      id: 'orderpilot',
      title: 'OrderPilot: Cash-on-Delivery Order Confirmation',
      track: 'ai',
      description:
        'Cash-on-delivery order confirmation by private link or chat, with exactly-once order writes and risk scores.',
      outcome:
        '20 of 20 evaluation scenarios passed with a deterministic stub LLM: 0 data leaks, 0 double applies, 0 writes without confirmation. Nothing is deployed.',
      metric: '20 / 20 eval scenarios, stub LLM',
      tech: ['Python 3.13', 'FastAPI', 'PostgreSQL 18', 'Redis 8', 'MCP', 'Next.js 16', 'Docker Compose'],
      highlights: [
        'Customers confirm, cancel or change the delivery time by private link or chat; the shop sees risk scores with reasons',
        'Exactly-once order writes: Redis GETDEL, a database claim row, a row lock with a version check, and one transaction',
        'The server sets customer_id and the model never sees it; the assistant proposes, and the customer confirms before any order change',
        '186 unit and integration tests and 49 web tests pass in CI; the eval uses a stub LLM, so it measures the pipeline',
        'Nothing is deployed and the repository is private; there are no browser or load tests',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Customer link', 'Chat agent', 'Redis GETDEL', 'Postgres', 'Shop console'] },
    },
    {
      id: 'docqueue',
      title: 'DocQueue: Document Inbox with a Hand-Written Redis Queue',
      track: 'fullstack',
      description:
        'Document inbox for accounting offices: phone uploads by link, and a hand-written Redis queue extracts invoice data.',
      outcome:
        'One host run of the eval with the stub extractor: 0 duplicate extractions, 0 stuck and 0 dead jobs. Docker Compose, CI and load tests are not verified.',
      metric: '0 duplicate extractions, stub extractor',
      tech: ['Python 3.13', 'FastAPI', 'PostgreSQL 18', 'Redis 8', 'Next.js 16', 'Docker Compose'],
      highlights: [
        'Redis reliable queue written by hand: claim, ack, fail, promote and reap run as Lua scripts',
        'Leases with a TTL and a reaper; a job is requeued only after two missed scans',
        'Backoff with jitter, and a dead-letter queue after five attempts',
        'Result recorded once in Postgres; the extractor call itself can still run twice',
        'Runs on the host with a stub extractor; Docker Compose, CI and load tests are not verified',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Upload', 'API', 'Redis queue', 'Worker', 'Postgres'] },
    },
    {
      id: 'crosstechedu-crm',
      title: 'Crosstechedu Apartment CRM',
      track: 'fullstack',
      description:
        'Apartment-management CRM at Crosstechedu on Flutter Web, FastAPI and PostgreSQL, a system I worked on.',
      outcome: 'Apartment CRM on Flutter Web, FastAPI and PostgreSQL, a company system I worked on.',
      metric: 'Company system',
      tech: ['Flutter Web', 'FastAPI', 'PostgreSQL', 'Google Sheets API', 'RBAC', 'Docker'],
      highlights: [
        'Company system I worked on; Crosstechedu runs it',
        'Flutter Web, FastAPI and PostgreSQL',
      ],
      links: [{ label: 'Company site', url: 'https://www.crosstechedu.com/', kind: 'live' }],
      preview: { kind: 'diagram', nodes: ['Flutter Web', 'FastAPI', 'PostgreSQL', 'Google Sheets API'] },
    },
    {
      id: 'tennis-analytics',
      title: 'Tennis Match Analytics — Computer Vision Pipeline',
      track: 'ai',
      description:
        'Tennis video pipeline with YOLOv8 player detection, a YOLOv5 ball detector and PyTorch court keypoints.',
      metric: 'YOLOv8 + YOLOv5 detectors',
      tech: ['Python', 'YOLOv8', 'YOLOv5', 'PyTorch', 'OpenCV'],
      highlights: [
        'PyTorch CNN for court keypoints, with a training notebook',
        'Mini-court module in the repository',
        'YOLOv8 player detection and a YOLOv5 ball detector fine-tuned for the ball',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/tennis-analysis', kind: 'github' }],
      preview: {
        kind: 'terminal',
        lines: [
          '$ python track.py --video match.mp4',
          '[yolov8]     players detected',
          '[yolov5]     ball detected',
          '→ results exported',
        ],
      },
    },
    {
      id: 'facefind',
      title: 'FaceFind — Face Recognition & Photo Retrieval',
      track: 'ai',
      description:
        'Face recognition product that finds the photos of a guest in an event gallery from a selfie, in Python and FastAPI.',
      metric: 'Selfie photo search',
      tech: ['Python', 'YuNet', 'AuraFace', 'FastAPI', 'Docker'],
      highlights: [
        'Finds the photos of a guest in an event gallery',
        'Python and FastAPI service',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Python', 'YuNet', 'AuraFace', 'FastAPI'] },
    },
    {
      id: 'family-health',
      title: 'Family Health — Home-Services Marketplace',
      track: 'mobile',
      description:
        'Flutter marketplace app that connects customers with home health and beauty technicians, worked on at HiveFive.',
      outcome: 'Home-services marketplace app with booking, vouchers and QR bank payments.',
      metric: 'Flutter · BLoC',
      tech: ['Flutter', 'BLoC', 'sqflite', 'Firebase', 'Geolocator'],
      highlights: [
        'Clean Architecture with BLoC across the Flutter app',
        'Booking flow with combos, vouchers and multi-method payment',
        'QR code bank payments and nearby technicians listed by distance',
      ],
      links: storeLinks('com.hifiveplus.familyhealth', '6738020362'),
      preview: { kind: 'store', app: 'Family Health' },
    },
    {
      id: 'connect-car-booking',
      title: 'Connect Car Booking — Ride-Hailing (Driver & Passenger)',
      track: 'mobile',
      description:
        'Flutter ride-hailing apps for drivers and passengers, with MapLibre GL routes and Socket.IO trip updates.',
      outcome: 'Driver and passenger ride-hailing apps with live MapLibre routes and Socket.IO trip updates.',
      metric: 'Driver & passenger apps',
      tech: ['Flutter', 'BLoC', 'GetIt', 'Firebase', 'Socket.IO', 'MapLibre GL'],
      highlights: [
        'Live route polylines on MapLibre GL with GPS updates',
        'Socket.IO trip updates between driver and passenger',
        'BLoC state management with GetIt',
      ],
      links: storeLinks('com.hifiveplus.carbooking', '6755243271'),
      preview: { kind: 'store', app: 'Connect Car Booking' },
    },
    {
      id: 'gplx-600',
      title: 'GPLX 600 Câu Ôn Thi — Driving-License Exam Prep',
      track: 'mobile',
      description:
        'Flutter driving-license exam prep app with dev, staging and production build flavors and AdMob monetization.',
      metric: '3 build flavors',
      tech: ['Flutter', 'Dart', 'AdMob'],
      highlights: [
        'Dev, staging and production build flavors',
        'Localized in English, Japanese and Vietnamese',
        'AdMob monetization and integration tests',
      ],
      links: storeLinks('com.crosstechedu.gplx', '6751185396'),
      preview: { kind: 'store', app: 'GPLX 600' },
    },
    {
      id: 'famhub',
      title: 'FamHub: Safe Zone Alerts — Family Geolocation & Safety',
      track: 'mobile',
      description:
        'Family safety app with background location and push alerts when members enter or leave geofenced safe zones.',
      metric: 'Geofenced safe zones',
      tech: ['Flutter', 'Background Location', 'Geofencing', 'Push Notifications'],
      highlights: [
        'Background location tracking',
        'Geofenced safe-zone alerts',
        'Push notifications',
      ],
      links: storeLinks('com.crosstechedu.kidscare', '6828317767'),
      preview: { kind: 'store', app: 'FamHub' },
    },
    {
      id: 'mail-infrastructure',
      title: 'Enterprise Self-Hosted Mail & Cloud Infrastructure',
      track: 'fullstack',
      description:
        'Worked on a self-hosted Linagora Twake Mail server for Crosstechedu, running on a Linux VPS.',
      metric: 'Self-hosted Twake Mail',
      tech: ['Linagora Twake Mail', 'Linux VPS'],
      highlights: [
        'Self-hosted Linagora Twake Mail deployment',
        'Runs on a Linux VPS',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Client', 'Twake Mail', 'Linux VPS'] },
    },
    {
      id: 'room-rental',
      title: 'Room Rental Management: Landlord, Tenant and Admin Platform',
      track: 'fullstack',
      description:
        'Rental management platform with a Django REST Framework API, a React frontend and PostgreSQL, live on Vercel.',
      metric: 'Render · Vercel',
      tech: ['Django', 'Django REST Framework', 'React', 'PostgreSQL', 'GitHub Actions', 'Render', 'Vercel'],
      highlights: [
        'Django REST Framework API with a React and Vite frontend',
        'GitHub Actions workflow in the repository',
        'Frontend live on Vercel, Render blueprint for the backend',
      ],
      links: [
        { label: 'GitHub', url: 'https://github.com/TienDat11/room-rental-management-system', kind: 'github' },
        { label: 'Live demo', url: 'https://room-rental-management-system-front.vercel.app', kind: 'live' },
      ],
      preview: {
        kind: 'diagram',
        nodes: ['React (Vercel)', 'Django REST API (Render)', 'PostgreSQL', 'GitHub Actions'],
      },
    },
    {
      id: 'kintai',
      title: 'Kintai: Attendance, Leave and Payroll System',
      track: 'fullstack',
      description:
        'HR system on Spring Boot and Angular with role-based access control, audit logging and a payroll module.',
      metric: 'Spring Boot + Angular',
      tech: ['Java', 'Spring Boot', 'Angular', 'TypeScript', 'Flyway', 'Docker Compose'],
      highlights: [
        'Payroll module in the Spring Boot backend',
        'Role-based access control with audit logging',
        'Flyway migrations and Docker Compose for local services',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/kintai', kind: 'github' }],
      preview: {
        kind: 'diagram',
        nodes: ['Angular (TypeScript)', 'Spring Boot API', 'Payroll module', 'Audit logging'],
      },
    },
    {
      id: 'bstories',
      title: 'BStories: Flutter Mobile App',
      track: 'mobile',
      description:
        'Flutter mobile app using BLoC state management, Socket.IO and Firebase Cloud Messaging push notifications.',
      metric: 'Flutter · BLoC · Socket.IO',
      tech: ['Flutter', 'Dart', 'BLoC', 'Socket.IO', 'FCM'],
      highlights: ['BLoC state management', 'Socket.IO integration', 'Firebase Cloud Messaging notifications'],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/b-stories', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['Flutter app', 'BLoC', 'Socket.IO', 'Firebase FCM'] },
    },
    {
      id: 'atlas-hrm',
      title: 'Atlas HRM: Vue 3 Dashboard Plan',
      track: 'fullstack',
      description:
        'Planned HR dashboard in Vue 3 with Pinia and Vue Router; the public repository holds the plan and notes.',
      metric: 'Planning repo · no app source',
      tech: ['Vue 3', 'Pinia', 'Vue Router', 'Axios'],
      highlights: [
        'Plan and stack written up in CLAUDE.md and PLAN.md',
        'The public repository holds planning files only',
        'Intended stack: Vue 3 Composition API, Pinia, Vue Router, Axios',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/atlas-hrm', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['Vue 3 (planned)', 'Pinia', 'Vue Router', 'Axios'] },
    },
    {
      id: 'conjob-mvp',
      title: 'ConJob MVP Social: Next.js Web App',
      track: 'fullstack',
      description: 'MVP social web app built with the Next.js App Router and TypeScript, with a login route in the repository.',
      metric: 'Next.js App Router · TypeScript',
      tech: ['Next.js', 'TypeScript'],
      highlights: ['Next.js App Router with TypeScript', 'Repository on GitHub'],
      links: [
        { label: 'GitHub', url: 'https://github.com/TienDat11/ConJob_Mvp_Social', kind: 'github' },
      ],
      preview: { kind: 'diagram', nodes: ['Next.js app', 'TypeScript', 'App Router', 'GitHub repo'] },
    },
    {
      id: 'happyco',
      title: 'HappyCo: Flutter E-commerce App',
      track: 'mobile',
      description: 'E-commerce app in Flutter structured in Clean Architecture layers, with BLoC state management and tests.',
      metric: 'Flutter · Clean Architecture',
      tech: ['Flutter', 'Dart', 'Clean Architecture'],
      highlights: ['Clean Architecture layering', 'Testing and deployment sections in the repository README'],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/HappyCo', kind: 'github' }, ...storeLinks('com.happyco', '6762468077')],
      preview: { kind: 'diagram', nodes: ['Flutter UI', 'Domain layer', 'Data layer', 'Repositories'] },
    },
    {
      id: 'huec-it-chatbot',
      title: 'HueCIT Chatbot RAG: Software Support Assistant',
      track: 'ai',
      description:
        'RAG chatbot that answers software how-to questions from internal guides and suggests fixes from error screenshots.',
      metric: 'Document Q&A + screenshot analysis',
      tech: ['Python', 'RAG', 'Image analysis'],
      highlights: [
        'Document Q&A over internal user guides (RAG pipeline)',
        'Error-screenshot recognition with fix guidance',
        'Retrieval with sentence-transformers and rank-bm25',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/huecit-chatbot-rag', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['Document RAG', 'Error-screenshot analysis', 'Fix guidance', 'Python'] },
    },
    {
      id: 'realestate-legal-rag',
      title: 'Real-Estate Legal Document Search: RAG for Brokers',
      track: 'ai',
      description:
        'RAG chatbot that helps real-estate brokers look up legal documents, planning records and price policy.',
      outcome: 'RAG chatbot for brokers over legal documents, planning records and price policy, with citations and a three-tier confidence level.',
      metric: 'Builds and typechecks',
      tech: ['Python', 'Next.js', 'RAG', 'Eval harness'],
      highlights: [
        'Ingest, API and eval directories in one repository',
        'Next.js frontend that builds and typechecks',
        'Designed with citations, a three-tier confidence level and an output guard',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/rag-real-estate', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['Next.js frontend', 'Python API', 'Ingest pipeline', 'Eval harness'] },
    },
    {
      id: 'omp-harness',
      title: 'omp-harness-plugin: Guardrails and Memory for a Coding Agent',
      track: 'ai',
      description:
        'Harness plugin for the omp coding agent with tool-policy guardrails, a read budget, telemetry and Zero-Mem memory.',
      metric: 'Tested on omp 18.12 to 18.17',
      tech: ['TypeScript', 'Node.js', 'Zero-Mem'],
      highlights: [
        'Deterministic tool policy and guardrails',
        'Read-budget guard and session telemetry',
        'Gated learning from structured task outcomes',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/omp-harness-plugin', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['omp agent', 'Tool policy', 'Telemetry', 'Zero-Mem memory'] },
    },
    {
      id: 'maestro',
      title: 'Maestro: Orchestration Harness for Claude Code',
      track: 'ai',
      description:
        'Orchestration harness for Claude Code where an Opus commander delegates to Sonnet and Haiku subagents.',
      metric: 'Zero-dependency Node CLI',
      tech: ['Claude Code', 'Node.js', 'Subagents'],
      highlights: [
        'Opus commander with Sonnet and Haiku subagents',
        'Routing, sensors, state and memory in one CLI',
        'Built on the ECC skill set',
      ],
      links: [{ label: 'GitHub', url: 'https://github.com/TienDat11/maestro', kind: 'github' }],
      preview: { kind: 'diagram', nodes: ['Opus commander', 'Sonnet subagents', 'Haiku subagents', 'Node CLI'] },
    },
    {
      id: 'thailand-fintech-app',
      title: 'Fintech app for the Thailand market',
      track: 'mobile',
      description:
        'Confidential Thailand fintech product (not public yet): QA and localisation across a Melos monorepo, with Phrase Strings and Firebase Test Lab, plus the top-up and payment UI.',
      outcome: 'Confidential Thailand fintech product, not public yet; owned localisation regression and device QA, and built the top-up and payment UI.',
      metric: 'Confidential, not public yet',
      tech: ['Flutter', 'Dart', 'Melos', 'Phrase Strings', 'Firebase Test Lab', 'Riverpod', 'go_router', 'Freezed'],
      highlights: [
        'Localisation split per feature module in a Melos monorepo, strings synced from Phrase Strings',
        'Device QA matrix on Firebase Test Lab; locale regression passes over every supported language',
        'UI layer for top-up and payment screens, from the team designs, with Riverpod state handling',
      ],
      links: [],
      preview: { kind: 'diagram', nodes: ['Flutter', 'Dart', 'Riverpod', 'go_router', 'Freezed', 'Melos'] },
    },
  ],
  moreProjects: [
    {
      name: 'Jinjer HRM dashboards',
      description:
        'Worked on React dashboards with HR analytics charts, using react-hook-form, Yup, Redux-Saga and Ant Design during Rikkeisoft client work. No public repository.',
      tech: ['React', 'Redux-Saga', 'Ant Design'],
    },
    {
      name: 'AKAS Bank client application',
      description:
        'Worked on web and mobile client features for a Japanese bank client in Volt MX Iris during Rikkeisoft client work. No public repository.',
      tech: ['Volt MX Iris'],
    },
    {
      name: 'Bootcamp and practice repositories (2023 to 2024)',
      description:
        'Coursework exercises in HTML, CSS, JavaScript, PHP and Laravel, including CRUD and front-end practice projects.',
      tech: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'],
    },
  ],

  experience: [
    {
      company: 'Crosstechedu',
      role: 'Full-Stack & Mobile Developer',
      period: '2026',
      highlights: [
        'Worked on the apartment management CRM (Flutter Web, FastAPI, PostgreSQL) with Kanban pipeline, RBAC and automatic Google Sheets API sync',
        'Contributed to the real-estate AI consultation platform (Next.js 15, FastAPI RAG) with cited source retrieval',
        'Worked on GPLX 600 and FamHub: Safe Zone Alerts',
        'Worked on a self-hosted enterprise mail server (Linagora Twake Mail) on a Linux VPS',
      ],
    },
    {
      company: 'HiveFive',
      role: 'Mobile Developer',
      period: 'Sep 2024 – Feb 2026',
      highlights: [
        'Worked on Family Health (Flutter)',
        'Worked on Connect Car Booking (Driver & Passenger), Flutter',
        'Flutter, Clean Architecture, BLoC, Firebase, Socket.IO, MapLibre GL and REST APIs',
      ],
    },
    {
      company: 'Rikkeisoft',
      role: 'Fresher Front-End Developer',
      period: 'Sep 2023 – Apr 2024',
      highlights: [
        'Joined as a 2nd-year university student (Sep 2023)',
        'Worked on a React dashboard with HR analytics charts for Jinjer HRM, and on AKAS Bank features for a Japanese bank in Volt MX Iris',
        'Integrated REST APIs and worked in Agile/Scrum sprints with code review and Git workflows',
      ],
    },
  ],

  education: [
    {
      school: 'Hue University of Sciences',
      degree: 'B.Sc. Information Technology (Software Engineering)',
      period: 'Jul 2022 — Jun 2026',
    },
    {
      school: 'CodeGym Huế',
      degree: 'PHP / Laravel Bootcamp, graduated with distinction',
      period: 'Jan 2023 — Jan 2024',
    },
  ],
}
