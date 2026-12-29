// All copy on the site lives here, so it can be updated without touching layout code.

export const profile = {
  name: 'Jeevan Allu',
  role: 'Full-stack and applied-AI engineer',
  // Shown in the hero pill next to the role. Set to '' to hide.
  status: 'Open to full-stack and applied-AI roles',
  location: 'Bengaluru & Hyderabad, India',
  email: 'allujeevan1225@gmail.com',
  phone: '+91-8639027170',
  linkedin: 'https://www.linkedin.com/in/JeevanAllu',
  github: 'https://github.com/dev-jeeva1225',
  // Drop your resume PDF into /public as resume.pdf to enable the download link.
  resume: './resume.pdf',
  // Hero. Words listed in headlineHighlight get the moving gradient.
  headline: 'I ship full-stack products end to end, from polished UIs to data pipelines and LLM systems.',
  headlineHighlight: ['ship', 'LLM'],
  // Phrases that rotate after "Currently building".
  building: ['full-stack products', 'applied-AI features', 'data pipelines', 'real-time systems'],
  intro:
    'Member of Technical Staff at Bluecopa. I own features across the stack: Svelte UIs, Node and Spring Boot services, Python workflow runtimes and applied LLMs. Joined as a data engineering intern, full-time in six months.',
}

// Closing section. Words listed in highlight get the moving gradient.
export const contact = {
  heading: 'Hiring engineers who ship? Let’s talk.',
  highlight: ['ship'],
  body: 'I’m looking for full-stack, backend and applied-AI engineering roles at product companies. Email is the quickest way to reach me.',
}

export const stats = [
  { value: '170+', label: 'merged pull requests since April 2026' },
  { value: '636', label: 'automated test cases added' },
  { value: '6', label: 'months from data engineering intern to full-time engineer' },
]

// "What I bring": the keywords a recruiter scans for, each backed by real work on this page.
export const strengths = [
  {
    title: 'Backend and API design',
    proof: 'Spring Boot and Node.js services with token auth, rate limits, circuit breakers and multi-tenant data access.',
  },
  {
    title: 'Applied AI and LLM engineering',
    proof: 'Schema-enforced LLM outputs on Anthropic and Gemini, hybrid-retrieval RAG, and an eval set for every model-facing feature.',
  },
  {
    title: 'Distributed and event-driven systems',
    proof: 'Temporal workflows, Pub/Sub event pipelines, idempotent webhooks and WebSocket sync.',
  },
  {
    title: 'Data engineering',
    proof: 'Ingestion-to-transformation pipelines on BigQuery, dbt and PostgreSQL, with reconciliation and SQL tuning.',
  },
  {
    title: 'Reliability and code quality',
    proof: '636 tests at work, 400+ on Prahari, zero-downtime migrations and concurrency-safe writes with advisory locks.',
  },
  {
    title: 'Product-minded frontend',
    proof: 'Svelte 5, SvelteKit and React UIs with AG Grid, real-time WebRTC and WebSocket features, and role-based views.',
  },
]

export const roles = [
  {
    title: 'Member of Technical Staff',
    org: 'Bluecopa',
    period: 'Apr 2026 – present',
    summary:
      'Own an LLM-assisted file-mapping engine end to end, and ship features and fixes across dashboards, workflows, financial statements, pipelines, workspaces and connectors.',
    points: [
      'Designed, built and own an LLM-assisted service that maps any CSV, Excel or JSON file onto a dataset schema, across 3 services and 48 merged pull requests, then shipped it into automated workflows as a reusable transform step.',
      'Built concurrency-safe run history in the Spring Boot data-plane API: idempotent run keys claimed under PostgreSQL advisory locks, with multi-tenant, workspace-scoped lookups.',
      'Improved reliability with a standard error contract across services: readable root causes instead of Python tracebacks, and no wasted retries for failures that cannot succeed.',
      'Root-caused recurring bulk-export failures to stale metric metadata in saved configs, fixed the save path, and built a self-service diagnosis tool that repairs old configs in bulk.',
      'Closed 160+ Jira tickets across 170+ pull requests, including a release-blocking cross-workspace user leak, a portal permission leak, a data migration that cross-wired file pointers, and a logger storm cut from 30 calls per page to 1.',
      'Built workspace creation with BigQuery warehouse setup and per-workspace blob storage, file-storage trash and restore, and ERP and payments connectors.',
    ],
  },
  {
    title: 'Junior Data Engineer Intern',
    org: 'Bluecopa',
    period: 'Nov 2025 – Apr 2026',
    summary: 'Data flows behind metrics, P&L and balance sheets, plus three AI and real-time prototypes.',
    points: [
      'Built ingestion-to-transformation data flows for financial constructs, and improved reconciliation logic and SQL performance.',
      'Prototyped document processing, event-driven email and browser calling systems, described below.',
    ],
  },
]

// The featured case study. Written as an engineering problem rather than a product
// pitch: what was hard, how it was solved, and what came out of it.
export const caseStudy = {
  // Short summary shown beside the section title.
  intro: 'An LLM-assisted engine that maps any spreadsheet onto a dataset schema. I designed and built it, from parser to audit trail.',
  title: 'From messy spreadsheet to clean, auditable dataset',
  context: 'Designed and built end to end · 2026',
  problem:
    'Finance teams receive files from banks, ERPs and vendors in every shape: mixed date formats, bracketed negatives, blank headers, even formulas inside data cells. Every upload needed manual cleanup before anyone could trust it.',
  approach:
    'An LLM proposes a column mapping as a strict, schema-enforced spec. A deterministic engine applies it, so the result is testable, repeatable and fully audited.',
  outcomes: [
    { value: '5', label: 'file formats parsed: CSV, XLSX, XLS, XLSB and JSON' },
    { value: '0', label: 'model calls when a saved mapping replays on next month’s file' },
    { value: '3', label: 'services shipped: Node.js, Python on Temporal, Spring Boot + PostgreSQL' },
  ],
}

// The pipeline really is a sequence, so it is shown as numbered steps.
export const caseStudySteps = [
  {
    title: 'Parse whatever arrives',
    body: 'CSV, XLSX, XLS, XLSB and JSON, across multiple sheets. Excel serial dates, mixed date formats in one column, two-digit years and blank headers are all handled before anything else runs.',
  },
  {
    title: 'Let the LLM propose, not decide',
    body: 'Anthropic or Gemini models suggest a column mapping as a schema-enforced spec. Users can edit that spec in plain language, or answer rules for blocked columns in a short chat.',
  },
  {
    title: 'Apply it deterministically',
    body: 'A transform engine compiles the spec and applies it: type coercion, extra columns passed through, missing ones filled. The same spec replays on next month’s file with no model call.',
  },
  {
    title: 'Leave an audit trail',
    body: 'Every run writes an audit workbook that traces each rejected or modified row to the rule that caused it, keeps the original file, and records run history.',
  },
]

export const caseStudyFacts = [
  'Node.js and Express service with token auth, workspace scoping, rate limits and Zod-validated routes',
  'Workflow step: the same mapping as an automation action across a SvelteKit UI, a Python executor on Temporal, and a Spring Boot + PostgreSQL mapping store keyed by SHA-256 column signatures',
  'Zero-downtime Flyway index migrations',
  'Spreadsheet formula-injection protection, verified against pyxlsb and pandas',
  '48 merged pull requests across 3 services',
]

// One-line intros shown under section titles.
export const sectionIntros = {
  strengths: 'The short version, with proof from real production work.',
  fixes: 'A few bugs and design calls I traced end to end.',
  projects: 'Personal builds, internship prototypes and university work. Keep scrolling to move through them; open any card for the full story.',
}

export const fixes = [
  {
    problem: 'Free-form LLM output could break a transform',
    fix: 'Restricted the model to a schema-enforced mapping spec; the transform itself stays deterministic and testable.',
  },
  {
    problem: 'Users saw Python tracebacks, and bad files retried again and again',
    fix: 'Returned readable root causes with stage and next action, and let non-retryable failures skip the retry policy.',
  },
  {
    problem: 'Saved column mappings were never offered again',
    fix: 'Traced it across UI, API and storage; mappings are now stored per data stream and replayed.',
  },
  {
    problem: 'A dashboard setting still showed unshared pages to viewers',
    fix: 'Fixed page filtering for the viewer role.',
  },
  {
    problem: 'Dashboard KPIs showed stale numbers',
    fix: 'Loaded metrics through their published definitions, keeping old reports working.',
  },
  {
    problem: 'Cells starting with = could run as formulas in Excel',
    fix: 'Escaped them in every output file.',
  },
]

// One project card. `pitch` is the one-liner on the card; `body` is the full write-up shown
// when the card is opened. `image` is a screenshot in /public/projects; without one the card
// draws a small illustration picked by `cover`. `live` shows a "Live app" link, `demo` an extra
// live link (labelled by `demoLabel`), `link` a "Code" link.
export type Cover = 'chart' | 'bars' | 'doc' | 'mail' | 'call' | 'gauge' | 'books'
export type Project = {
  title: string
  pitch?: string
  body: string
  metrics?: { value: string; label: string }[]
  image?: string
  /** Extra screenshots shown in the opened card. */
  gallery?: { src: string; alt: string }[]
  cover?: Cover
  tags: string[]
  categories: string[]
  live?: string
  demo?: string
  demoLabel?: string
  link?: string
}

// Personal projects, newest first.
export const personal: Project[] = [
  {
    title: 'FirstMerge: from “I want to contribute” to a merged PR',
    pitch: 'Takes a newcomer to their first merged open-source PR, with AI code tours that explain the fix but never write it.',
    metrics: [
      { value: '8,000+', label: 'beginner issues ranked' },
      { value: '63%', label: 'right first file, vs 32% for BM25' },
      { value: '360+', label: 'automated tests' },
    ],
    image: './projects/firstmerge.jpg',
    body: 'Takes a newcomer to their first merged open-source PR in four steps. Pick ranks 8,000+ beginner issues across 315 repos by how maintainers really treat newcomers (first-reply time and merge rate from each repo’s last 90 days), on a spinnable SVG globe. Understand is an AI code tour of the exact files to change, built ahead of time from the issue: every cited line is checked against the commit, and a tour that contains a ready-made fix is dropped, because it explains and never writes the patch. On a held-out set of 54 real issues its first file is right 63% of the time, against 32% for BM25 search. Build gives a claim template and checklist; Merge tracks the PR and explains each review in plain words. Spring Boot syncs GitHub through GraphQL into Postgres, Python batch jobs run the LLM work on free Groq and Gemini tiers with daily budgets, and visitors only ever read static files, so the sleeping API is never woken. 360+ automated tests, a k6 load test under Render’s free limits, 0 axe violations, and it runs at zero cost on Render, Neon, Vercel and GitHub Actions.',
    tags: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Python', 'LLM evals', 'GitHub GraphQL', 'React 19', 'TypeScript', 'GitHub Actions'],
    categories: ['AI and LLMs', 'Full-stack', 'Backend'],
    live: 'https://firstmerge-one.vercel.app',
    link: 'https://github.com/dev-jeeva1225/firstmerge',
  },
  {
    title: 'Prahari AI: a guard between your app and the LLM',
    pitch: 'An OpenAI-compatible LLM gateway that masks Indian PII, caches safely and fails over between providers.',
    metrics: [
      { value: '100%', label: 'PII precision and recall' },
      { value: '0%', label: 'false cache hits, down from 48.1%' },
      { value: '33 ms', label: 'p95 cache hit' },
    ],
    image: './projects/prahari.jpg',
    gallery: [{ src: './projects/paysetu.jpg', alt: 'PaySetu, an example support chatbot that sends every call through Prahari' }],
    body: 'An OpenAI-compatible LLM gateway built for Indian apps: point the standard OpenAI SDK at it and every call is protected. It masks Aadhaar, PAN, card and UPI details before the provider sees them and restores them in the answer, even mid-stream (100% precision and recall on 554 synthetic entities). An exact and a pgvector semantic cache cut cost, with an entity guard that refuses near-matches whose amounts or IDs differ: false hits fell from 48.1% to 0% on 216 adversarial pairs, and cache hits return in 33 ms at p95. Per-key budgets in rupees, Postgres token-bucket rate limits, and Gemini to Groq failover with Resilience4j circuit breakers. Ask Prahari, a RAG docs assistant, answers with citations using hybrid BM25 + MiniLM retrieval (Hit@5 86.7% on a held-out question set). A React dashboard shows spend, savings and a per-stage timing waterfall for every request. 400+ automated tests, 92.1% core coverage, and it runs at zero cost on Render, Neon and Vercel.',
    tags: ['Java 21', 'Spring Boot', 'PostgreSQL', 'pgvector', 'RAG', 'ONNX embeddings', 'Resilience4j', 'React 19', 'TypeScript', 'Docker'],
    categories: ['AI and LLMs', 'Backend', 'Full-stack'],
    live: 'https://prahari-ai-sigma.vercel.app',
    demo: 'https://paysetu-support.vercel.app',
    demoLabel: 'Example chatbot',
    link: 'https://github.com/dev-jeeva1225/prahari-ai',
  },
  {
    title: 'TradeVelocity: analytics for active traders',
    pitch: 'Turns a trader’s daily P/L and fixed costs into a running ledger with runway, drawdown and streaks.',
    metrics: [
      { value: '0', label: 'chart libraries: every chart is hand-built SVG' },
    ],
    cover: 'chart',
    body: 'Turns a trader’s daily P/L, brokerage, expenses and fixed obligations (rent, EMI, chit funds) into a running day-by-day ledger. A pure, framework-free finance engine derives net worth, cash runway, auto-savings from profits, expectancy, max drawdown and win/loss streaks. Supabase auth and Postgres with per-user upserts and optimistic UI updates. Every chart, from the equity curve to the calendar heatmap, is hand-built in SVG with no charting library.',
    tags: ['React 19', 'Vite', 'Supabase', 'PostgreSQL', 'SVG charts', 'Tailwind CSS'],
    categories: ['Full-stack', 'Frontend'],
    live: 'https://trade-velocity-alpha.vercel.app',
    link: 'https://github.com/dev-jeeva1225/TradeVelocity',
  },
  {
    title: 'Multi-user expense and debt tracker',
    pitch: 'Daily spending, who owes whom, and monthly reports, with each user’s data isolated in every API route.',
    cover: 'bars',
    body: 'A Next.js App Router app where each user logs daily spending, tracks who owes whom, and gets monthly reports with category and daily-spend charts. NextAuth credentials login with bcrypt and JWT sessions, middleware-protected routes, and per-user data isolation checked in every API route. Zod-validated endpoints over Prisma and PostgreSQL, with tag-based server caching that keeps dashboards fast and refreshes them the moment data changes.',
    tags: ['Next.js 14', 'TypeScript', 'Prisma', 'PostgreSQL', 'NextAuth', 'Zod', 'Recharts'],
    categories: ['Full-stack', 'Backend'],
    live: 'https://expense-tracker-ten-chi-31.vercel.app',
    link: 'https://github.com/dev-jeeva1225/expense-tracker',
  },
]

export const prototypes: Project[] = [
  {
    title: 'Claims from vendor PDFs',
    cover: 'doc',
    body: 'Text PDFs go to PDFPlumber and PDFMiner, scans to Tesseract OCR; regex clean-up, LLM extraction with DSPy, then validation. I benchmarked models on cost against accuracy.',
    tags: ['Python', 'DSPy', 'Tesseract OCR', 'LLM evaluation'],
    categories: ['AI and LLMs', 'Backend'],
  },
  {
    title: 'Email that keeps the thread',
    cover: 'mail',
    body: 'A send, receive and reply system on EmailEngine and Gmail. Google Pub/Sub pushes events to webhooks and FastAPI, which replaced polling; thread and message IDs keep conversations together.',
    tags: ['FastAPI', 'Google Pub/Sub', 'Webhooks', 'Docker'],
    categories: ['Backend', 'Real-time'],
  },
  {
    title: 'Calling customers from the browser',
    cover: 'call',
    body: 'WebRTC calling for collections agents, bridged to phone numbers over SIP/PSTN. A FastAPI layer runs the call lifecycle, with idempotent webhooks and WebSocket sync for many agents at once.',
    tags: ['WebRTC', 'SIP/PSTN', 'WebSockets', 'OAuth'],
    categories: ['Real-time', 'Backend'],
  },
]

export const earlier: Project[] = [
  {
    title: 'Nutrient deficiency in coffee leaves',
    image: './projects/nutrient.jpg',
    body: 'MobileNet classification and a YOLOv8 detector trained on CVAT-annotated images, with organic remedy recommendations. Published at ICSVREC 2025 (Taylor & Francis).',
    tags: ['Deep learning', 'YOLOv8', 'MobileNet'],
    categories: ['AI and LLMs'],
    live: 'https://nutrientdeficiency.vercel.app',
  },
  {
    title: 'Real-time speedometer',
    cover: 'gauge',
    body: 'React, Node.js and MongoDB app streaming simulated speed readings every second over Socket.IO to a live gauge.',
    tags: ['React', 'Socket.IO', 'MongoDB'],
    categories: ['Real-time', 'Frontend'],
  },
  {
    title: 'Digital library',
    cover: 'books',
    body: 'Spring Boot REST APIs for issuing and returning books and managing users, with Spring Data JPA and authentication.',
    tags: ['Java', 'Spring Boot', 'JPA'],
    categories: ['Backend'],
  },
]

export const skills = [
  { group: 'Languages', items: ['Java', 'Python', 'TypeScript', 'SQL', 'JavaScript'] },
  { group: 'Frontend', items: ['Svelte 5', 'SvelteKit', 'React', 'Tailwind CSS', 'AG Grid'] },
  { group: 'Backend', items: ['Spring Boot', 'Resilience4j', 'FastAPI', 'Node.js', 'Express', 'REST', 'WebSockets', 'WebRTC'] },
  { group: 'Data and infrastructure', items: ['PostgreSQL', 'pgvector', 'BigQuery', 'dbt', 'Temporal', 'Flyway', 'Google Pub/Sub', 'Docker'] },
  { group: 'AI', items: ['RAG', 'LLM evals', 'Structured LLM outputs', 'Anthropic', 'Gemini', 'Vercel AI SDK', 'DSPy', 'ONNX', 'Tesseract OCR'] },
  { group: 'Testing and delivery', items: ['JUnit 5', 'Testcontainers', 'WireMock', 'k6', 'Vitest', 'Supertest', 'pytest', 'Git', 'GitHub', 'GitHub Actions'] },
]

export const education = {
  school: 'Vishnu Institute of Technology, Bhimavaram',
  degree: 'B.Tech in Computer Science and Engineering, Honors in Artificial Intelligence',
  period: '2021 – 2025',
  grade: 'CGPA 9.09 / 10',
}

export const recognition = [
  'Paper: “Deep Learning-Based Detection of Nutrient Deficiency in Coffee Plants Using Leaf Analysis and Organic Remedy Recommendations”, ICSVREC 2025, Taylor & Francis',
  'Second prize, Debugging Derby, VALIANT 2K23',
  'ServiceNow Certified System Administrator and Certified Application Developer',
  'Represented JNV in the inter-school national badminton championship, Hyderabad region',
]
