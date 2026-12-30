export interface InitialResourceCandidate {
  title: string;
  slug: string;
  categorySlug: string;
  tagline: string;
  summary: string;
  reviewBody: string;
  personalRecommendation: string;
  experienceLevel:
    | 'personally_used'
    | 'production_tested'
    | 'currently_exploring'
    | 'research_based'
    | 'arrry_product';
  pricingModel: 'free' | 'freemium' | 'paid' | 'custom';
  licenseType: string | null;
  pricingNote: string;
  startingPrice: number | null;
  pricingCurrency: 'USD' | 'INR' | null;
  officialUrl: string;
  documentationUrl: string;
  githubUrl: string | null;
  keyFeatures: string[];
  bestFor: string[];
  thinkTwiceIf: string[];
  pros: string[];
  cons: string[];
  alternatives: string[];
  secondaryTags: string[];
  faq: Array<{ question: string; answer: string }>;
  affiliateStatusNote: string;
  seoTitle: string;
  seoDescription: string;
}

export const INITIAL_15_RESOURCE_CANDIDATES: readonly InitialResourceCandidate[] = [
  {
    title: 'Supabase',
    slug: 'supabase',
    categorySlug: 'databases-storage',
    tagline: 'Open-source Postgres development platform with Auth, Storage, and RLS',
    summary:
      'Supabase combines managed PostgreSQL with authentication, file storage, Row Level Security, and instant APIs without vendor lock-in.',
    reviewBody:
      '## Overview\n\nSupabase provides a full PostgreSQL database paired with GoTrue authentication, S3-compatible object storage, and auto-generated PostgREST APIs. Because authorization lives directly in PostgreSQL Row Level Security policies, access rules remain enforced regardless of which client or server route queries the database.\n\n## Why We Use It\n\nIn ARRRY web applications, Supabase handles database migrations, Email OTP authentication, private/public Storage buckets, and safe read-only views with predictable SQL tooling.',
    personalRecommendation:
      'Production-tested across ARRRY web platforms where PostgreSQL RLS and clean SQL migrations are preferred over proprietary NoSQL locks.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Apache-2.0 (Self-hostable)',
    pricingNote: 'Free tier includes 2 projects (500 MB DB, pauses after 7 days inactivity); Pro starts at $25/month.',
    startingPrice: 25,
    pricingCurrency: 'USD',
    officialUrl: 'https://supabase.com',
    documentationUrl: 'https://supabase.com/docs',
    githubUrl: 'https://github.com/supabase/supabase',
    keyFeatures: [
      'Full PostgreSQL 17 database with extensions and SQL migrations',
      'Row Level Security (RLS) enforced at the database boundary',
      'Built-in Auth (Email OTP, OAuth, MFA) and S3-backed Storage',
      'Local Docker CLI workflow for offline development and type generation',
    ],
    bestFor: ['Full-stack Next.js and TypeScript apps', 'Teams wanting SQL and RLS control'],
    thinkTwiceIf: ['You need zero-pause free staging without upgrading to Pro'],
    pros: ['Standard PostgreSQL portability', 'Strong local Docker CLI', 'Row Level Security'],
    cons: ['Free tier projects pause after 7 days of inactivity', 'Requires careful RLS testing'],
    alternatives: ['Neon', 'Render PostgreSQL', 'Self-hosted PostgreSQL'],
    secondaryTags: ['postgresql', 'auth', 'storage', 'baas'],
    faq: [
      {
        question: 'Does Supabase free tier pause inactive projects?',
        answer: 'Yes. Free tier projects pause after 7 days of inactivity; the $25/month Pro tier removes auto-pausing and adds daily backups.',
      },
    ],
    affiliateStatusNote: 'Partner / Experts ecosystem; no active cash affiliate programme verified.',
    seoTitle: 'Supabase Review, Pricing & Architecture Notes | ARRRY',
    seoDescription:
      'Practical review of Supabase PostgreSQL, Row Level Security, Auth, Storage, and pricing for production Next.js applications.',
  },
  {
    title: 'Vercel',
    slug: 'vercel',
    categorySlug: 'cloud-hosting',
    tagline: 'Frontend cloud and Next.js deployment platform with instant previews',
    summary:
      'Vercel streamlines Next.js deployments with Git-integrated preview URLs, edge caching, and branch-scoped environment variables.',
    reviewBody:
      '## Overview\n\nVercel builds and serves Next.js App Router applications with zero-config SSR, ISR, and per-PR preview deployments.\n\n## Commercial Note\n\nHobby is strictly for personal non-commercial projects; commercial agency portfolios, client work, and affiliate sites require Vercel Pro ($20/seat/month) or another commercial host.',
    personalRecommendation:
      'Production-tested for Next.js previews and zero-downtime rollbacks; verify Pro plan eligibility for commercial sites.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Hobby $0 (non-commercial only); Pro starts at $20/seat/month with commercial usage rights.',
    startingPrice: 20,
    pricingCurrency: 'USD',
    officialUrl: 'https://vercel.com',
    documentationUrl: 'https://vercel.com/docs',
    githubUrl: 'https://github.com/vercel/vercel',
    keyFeatures: [
      'Automatic per-branch and per-PR preview deployments',
      'Branch-scoped environment variables and instant deployment rollbacks',
      'Native Next.js App Router, Image Optimization, and Edge Network',
    ],
    bestFor: ['Next.js teams needing fast PR previews', 'Zero-config SSR deployments'],
    thinkTwiceIf: ['You run long-running background workers or want predictable flat VPS pricing'],
    pros: ['Best-in-class Next.js DX', 'Instant rollbacks', 'Branch-scoped env vars'],
    cons: ['Commercial projects require Pro ($20/seat/mo)', 'Usage overages can add up on high-bandwidth apps'],
    alternatives: ['Cloudflare Pages', 'Render', 'Coolify on VPS'],
    secondaryTags: ['nextjs', 'hosting', 'serverless', 'ci-cd'],
    faq: [
      {
        question: 'Can commercial websites stay on Vercel Hobby?',
        answer: 'No. Vercel Terms of Service restrict Hobby to personal non-commercial use; commercial sites require Pro.',
      },
    ],
    affiliateStatusNote: 'Agency Partner Program; application required.',
    seoTitle: 'Vercel Review, Pricing & Plan Eligibility | ARRRY',
    seoDescription:
      'Production notes on Vercel for Next.js deployments, branch-scoped previews, and Hobby vs Pro commercial eligibility.',
  },
  {
    title: 'Cloudflare',
    slug: 'cloudflare',
    categorySlug: 'cloud-hosting',
    tagline: 'Global DNS, CDN, WAF, Turnstile, Workers, and R2 object storage',
    summary:
      'Cloudflare delivers fast authoritative DNS, DDoS protection, Turnstile bot verification, and zero-egress R2 storage.',
    reviewBody:
      '## Overview\n\nCloudflare sits at the edge for DNS management, email routing, TLS, Turnstile spam protection, and serverless Workers.\n\n## Why We Use It\n\nARRRY uses Cloudflare DNS and Turnstile anti-spam verification in production for reliable, privacy-conscious protection without intrusive visual puzzles.',
    personalRecommendation:
      'Production-tested for authoritative DNS, TLS, and Turnstile form protection.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free DNS/CDN/Turnstile and 100k Workers req/day; Workers Paid starts at $5/month; Pro at $20/month.',
    startingPrice: 5,
    pricingCurrency: 'USD',
    officialUrl: 'https://www.cloudflare.com',
    documentationUrl: 'https://developers.cloudflare.com',
    githubUrl: 'https://github.com/cloudflare',
    keyFeatures: [
      'Fast global authoritative DNS and automatic SSL/TLS',
      'Cloudflare Turnstile privacy-friendly form protection',
      'Workers serverless compute and R2 zero-egress object storage',
    ],
    bestFor: ['DNS management and edge security', 'Zero-egress static/media hosting'],
    thinkTwiceIf: ['You require traditional full-stack Node.js stateful servers'],
    pros: ['Generous free DNS and CDN', 'Zero R2 egress fees', 'Fast propagation'],
    cons: ['Workers runtime differs from full Node.js in some libraries'],
    alternatives: ['Vercel', 'AWS CloudFront'],
    secondaryTags: ['dns', 'cdn', 'security', 'turnstile'],
    faq: [
      {
        question: 'Is Cloudflare DNS free for custom domains?',
        answer: 'Yes, Cloudflare Free includes authoritative DNS, universal SSL, and DDoS mitigation.',
      },
    ],
    affiliateStatusNote: 'Authorized Partner / Agency program; no public self-serve cash affiliate link.',
    seoTitle: 'Cloudflare DNS, Turnstile & Edge Review | ARRRY',
    seoDescription:
      'Practical guide to Cloudflare DNS, Turnstile, Workers, and R2 pricing for modern web applications.',
  },
  {
    title: 'GitHub',
    slug: 'github',
    categorySlug: 'developer-tools',
    tagline: 'Source control, pull requests, and automated CI/CD with GitHub Actions',
    summary:
      'GitHub hosts source repositories, code review workflows, and automated TypeScript/lint/test CI pipelines.',
    reviewBody:
      '## Overview\n\nGitHub provides Git hosting, branch protection, pull-request checks, and GitHub Actions workflows.\n\n## Why We Use It\n\nEvery ARRRY repository uses GitHub pull requests and GitHub Actions to gate merges on TypeScript, ESLint, Vitest, production builds, and Playwright accessibility checks.',
    personalRecommendation:
      'Production-tested backbone for source control, PR workflows, and automated CI.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free for public/private repos with 2,000 Actions minutes/mo; Team starts at $4/user/month.',
    startingPrice: 4,
    pricingCurrency: 'USD',
    officialUrl: 'https://github.com',
    documentationUrl: 'https://docs.github.com',
    githubUrl: 'https://github.com/github',
    keyFeatures: [
      'Pull requests, code review, and branch protection rules',
      'GitHub Actions CI/CD workflows',
      'Dependabot security alerts and secret scanning',
    ],
    bestFor: ['All software engineering teams', 'Automated CI/CD pipelines'],
    thinkTwiceIf: ['You require fully air-gapped on-premise hosting without enterprise licensing'],
    pros: ['Universal developer ecosystem', 'Tight Vercel/Supabase integrations', 'Generous free tier'],
    cons: ['Large Playwright browser downloads on Actions can occasionally stall'],
    alternatives: ['GitLab', 'Bitbucket'],
    secondaryTags: ['git', 'ci-cd', 'devtools'],
    faq: [
      {
        question: 'Is GitHub Actions free for private repositories?',
        answer: 'Yes. Free accounts include 2,000 GitHub Actions minutes per month for public and private repositories (public repositories have unlimited standard runner minutes).',
      },
      {
        question: 'What is the GitHub Student Developer Pack?',
        answer: 'Verified students receive free access to GitHub Pro plus partner developer tool credits and domains.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'GitHub & GitHub Actions Review | ARRRY',
    seoDescription: 'How ARRRY uses GitHub PRs and GitHub Actions for TypeScript, Vitest, and Playwright CI.',
  },
  {
    title: 'Resend',
    slug: 'resend',
    categorySlug: 'email-communication',
    tagline: 'Developer-first transactional email API and custom SMTP with React Email',
    summary:
      'Resend provides clean transactional email APIs, domain DKIM/SPF verification, and reliable custom SMTP for authentication.',
    reviewBody:
      '## Overview\n\nResend simplifies transactional email delivery with scoped API keys, clean DNS verification (DKIM/SPF), and React Email compatibility.\n\n## Why We Use It\n\nARRRY uses Resend for both website contact inquiries and scoped Supabase Custom SMTP delivery for admin OTP verification codes.',
    personalRecommendation:
      'Production-tested for transactional emails and scoped auth SMTP delivery.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free up to 3,000 emails/month (100/day, 1–3 domains); Pro starts at $20/month.',
    startingPrice: 20,
    pricingCurrency: 'USD',
    officialUrl: 'https://resend.com',
    documentationUrl: 'https://resend.com/docs',
    githubUrl: 'https://github.com/resend',
    keyFeatures: [
      'Domain-scoped sending API keys and clean SMTP relay',
      'Fast DKIM and SPF verification',
      'First-class React Email and TypeScript SDK',
    ],
    bestFor: ['Transactional emails and auth OTP delivery', 'React/Next.js developers'],
    thinkTwiceIf: ['You need bulk marketing newsletters at ultra-low cost per million'],
    pros: ['Minimal setup', 'Scoped API keys', 'Clean deliverability logs'],
    cons: ['Free tier capped at 100 emails/day'],
    alternatives: ['Postmark', 'Amazon SES', 'Brevo'],
    secondaryTags: ['email', 'smtp', 'transactional'],
    faq: [
      {
        question: 'Can Resend be used as Custom SMTP for Supabase Auth?',
        answer: 'Yes. Create a domain-scoped sending key in Resend and configure smtp.resend.com with user resend in Supabase Auth SMTP settings.',
      },
      {
        question: 'What are the free-tier limits on Resend?',
        answer: 'The free tier allows up to 3,000 emails per month with a daily cap of 100 emails per day.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Resend Transactional Email & SMTP Review | ARRRY',
    seoDescription: 'Production review of Resend email API, domain verification, scoped SMTP keys, and pricing.',
  },
  {
    title: 'Upstash',
    slug: 'upstash',
    categorySlug: 'databases-storage',
    tagline: 'Serverless Redis, Vector, and QStash built for edge and HTTP environments',
    summary:
      'Upstash offers pay-per-request serverless Redis over HTTP REST, ideal for rate limiting and caching in serverless functions.',
    reviewBody:
      '## Overview\n\nUpstash exposes Redis over a low-latency REST API so serverless Next.js functions and Edge middleware can run atomic rate limits without persistent TCP pools.',
    personalRecommendation:
      'Used in ARRRY’s contact-form rate-limiting adapter; admin auth uses PostgreSQL rate limiting to minimize external dependencies.',
    experienceLevel: 'personally_used',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free tier up to 500k commands/month; Pay-as-you-go ~$0.20 per 100k commands or fixed from $10/month.',
    startingPrice: 10,
    pricingCurrency: 'USD',
    officialUrl: 'https://upstash.com',
    documentationUrl: 'https://upstash.com/docs',
    githubUrl: 'https://github.com/upstash',
    keyFeatures: ['HTTP REST Redis API', 'Global read replicas', 'Built-in QStash & Vector'],
    bestFor: ['Serverless rate limiting', 'Edge caching without TCP connection limits'],
    thinkTwiceIf: ['You already have low-latency Postgres and prefer fewer external SaaS vendors'],
    pros: ['Zero idle connection overhead', 'Great REST SDK'],
    cons: ['Per-command pricing can spike under uncached polling'],
    alternatives: ['PostgreSQL rate limiting', 'Redis Cloud'],
    secondaryTags: ['redis', 'serverless', 'rate-limiting'],
    faq: [
      {
        question: 'Why use Upstash instead of standard Redis in Next.js?',
        answer: 'Upstash exposes Redis over HTTP REST, avoiding persistent TCP connection limits in serverless and Edge runtimes.',
      },
      {
        question: 'When is PostgreSQL rate limiting preferable?',
        answer: 'When you already run PostgreSQL and want zero additional third-party quota or billing dependencies for low-volume auth endpoints.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Upstash Serverless Redis Review & Pricing | ARRRY',
    seoDescription: 'Overview of Upstash REST Redis for Next.js serverless rate limiting and caching.',
  },
  {
    title: 'Neon',
    slug: 'neon',
    categorySlug: 'databases-storage',
    tagline: 'Serverless PostgreSQL with instant branching and scale-to-zero compute',
    summary:
      'Neon separates Postgres storage and compute, enabling copy-on-write database branches for preview environments.',
    reviewBody:
      '## Overview\n\nNeon brings Git-like branching to PostgreSQL, allowing isolated preview databases to spin up in seconds and scale to zero when idle.',
    personalRecommendation:
      'Strong serverless Postgres option when database branching per PR is a top priority.',
    experienceLevel: 'research_based',
    pricingModel: 'freemium',
    licenseType: 'Apache-2.0 (Core) / SaaS',
    pricingNote: 'Free tier includes 0.5–1 GB storage/project and 100 compute-hours; usage-based paid plans.',
    startingPrice: 19,
    pricingCurrency: 'USD',
    officialUrl: 'https://neon.tech',
    documentationUrl: 'https://neon.tech/docs',
    githubUrl: 'https://github.com/neondatabase/neon',
    keyFeatures: ['Instant copy-on-write Postgres branches', 'Scale-to-zero compute', 'Serverless HTTP/WebSocket driver'],
    bestFor: ['PR-isolated database previews', 'Serverless Postgres workloads'],
    thinkTwiceIf: ['Cold-start wake latency on idle branches is unacceptable without always-on compute'],
    pros: ['Fast branching', 'Generous project count on free tier'],
    cons: ['No built-in Auth/Storage bundle like Supabase'],
    alternatives: ['Supabase', 'Render PostgreSQL'],
    secondaryTags: ['postgresql', 'serverless', 'branching'],
    faq: [
      {
        question: 'How does Neon differ from Supabase?',
        answer: 'Neon focuses purely on serverless PostgreSQL and database branching, whereas Supabase bundles PostgreSQL with Auth, Storage, and Edge Functions.',
      },
      {
        question: 'Does Neon scale to zero on the free tier?',
        answer: 'Yes. Idle compute suspends automatically after inactivity and wakes on the next query.',
      },
    ],
    affiliateStatusNote: 'Partner programme available; no general self-serve cash affiliate link verified.',
    seoTitle: 'Neon Serverless Postgres Review & Pricing | ARRRY',
    seoDescription: 'Evaluation of Neon serverless Postgres branching, scale-to-zero compute, and pricing.',
  },
  {
    title: 'Render',
    slug: 'render',
    categorySlug: 'cloud-hosting',
    tagline: 'Managed cloud platform for web services, background workers, cron jobs, and Postgres',
    summary:
      'Render runs Dockerized services, Node/Python backends, background queues, and managed Postgres with predictable pricing.',
    reviewBody:
      '## Overview\n\nRender fills the gap between serverless frontends and raw VPS administration, letting teams deploy Docker containers, cron jobs, and long-running workers easily.',
    personalRecommendation:
      'Production-tested for ARRRY backend APIs on Render.com when persistent Node/Express or worker runtimes are needed.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free tier for hobby web services (spins down on idle); Starter compute from $7/month.',
    startingPrice: 7,
    pricingCurrency: 'USD',
    officialUrl: 'https://render.com',
    documentationUrl: 'https://render.com/docs',
    githubUrl: null,
    keyFeatures: ['Managed web services & Docker containers', 'Cron jobs and background workers', 'Managed Postgres & Redis'],
    bestFor: ['Long-running Node/Python APIs', 'Background job workers'],
    thinkTwiceIf: ['You rely on global edge SSR for ultra-low latency static pages'],
    pros: ['Predictable flat pricing', 'Supports arbitrary Dockerfiles'],
    cons: ['Free web services sleep after 15 minutes of inactivity'],
    alternatives: ['Railway', 'Fly.io', 'Vercel'],
    secondaryTags: ['hosting', 'docker', 'workers'],
    faq: [
      {
        question: 'Do Render free web services stay awake 24/7?',
        answer: 'No. Free web services spin down after 15 minutes of inactivity and incur a cold start on the next request; Starter instances ($7/mo) stay always-on.',
      },
      {
        question: 'When should I pick Render over Vercel?',
        answer: 'Choose Render for persistent Docker containers, cron jobs, WebSockets, or long-running Python/Node workers.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Render Cloud Hosting Review & Pricing | ARRRY',
    seoDescription: 'Render platform review for Docker services, background workers, and managed Postgres.',
  },
  {
    title: 'Cloudinary',
    slug: 'cloudinary',
    categorySlug: 'design-media',
    tagline: 'Programmable image and video optimization, transformation, and CDN delivery',
    summary:
      'Cloudinary automates responsive image resizing, AVIF/WebP conversion, and video transcoding via URL parameters.',
    reviewBody:
      '## Overview\n\nCloudinary handles media-heavy applications where dynamic cropping, format negotiation, and video delivery matter.',
    personalRecommendation:
      'Production-tested across ARRRY web platforms for signed media uploads, dynamic image optimization, and CDN delivery.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free tier with 25 monthly credits; Plus tier starts at $89/month.',
    startingPrice: 89,
    pricingCurrency: 'USD',
    officialUrl: 'https://cloudinary.com',
    documentationUrl: 'https://cloudinary.com/documentation',
    githubUrl: 'https://github.com/cloudinary',
    keyFeatures: ['URL-based image & video transformations', 'Automatic AVIF/WebP optimization', 'Global media CDN'],
    bestFor: ['Media-heavy storefronts and user uploads', 'Automated video transcoding'],
    thinkTwiceIf: ['Your site only serves a few static assets handled by next/image'],
    pros: ['Rich transformation pipeline', 'Generous free starter credits'],
    cons: ['Paid Plus jump ($89/mo) is steep for small sites'],
    alternatives: ['Cloudflare Images', 'Supabase Storage + next/image'],
    secondaryTags: ['media', 'cdn', 'images'],
    faq: [
      {
        question: 'When is Cloudinary worth adding over next/image?',
        answer: 'Use Cloudinary when users upload high-volume images or video requiring dynamic cropping, watermarks, or video transcoding.',
      },
      {
        question: 'How does Cloudinary free tier billing work?',
        answer: 'The free plan provides 25 monthly credits shared across storage, bandwidth, and transformations.',
      },
    ],
    affiliateStatusNote: 'Structured Partner Program (application required).',
    seoTitle: 'Cloudinary Media & CDN Review | ARRRY',
    seoDescription: 'Overview of Cloudinary media optimization, transformations, and credit-based pricing.',
  },
  {
    title: 'Docker',
    slug: 'docker',
    categorySlug: 'developer-tools',
    tagline: 'Container runtime and Compose tooling for reproducible local and production builds',
    summary:
      'Docker standardizes local development stacks and production container deployments across macOS, Linux, and CI.',
    reviewBody:
      '## Overview\n\nDocker Compose powers reproducible multi-service local environments—including ARRRY’s local PostgreSQL, Auth, Storage, and Mailpit stack.',
    personalRecommendation:
      'Production-tested essential for reproducible local Supabase stacks and containerized deployments.',
    experienceLevel: 'production_tested',
    pricingModel: 'freemium',
    licenseType: 'Apache-2.0 (Engine) / Subscription (Desktop)',
    pricingNote: 'Free for personal/small business (<250 employees and <$10M revenue); Pro from $9–$11/month.',
    startingPrice: 9,
    pricingCurrency: 'USD',
    officialUrl: 'https://www.docker.com',
    documentationUrl: 'https://docs.docker.com',
    githubUrl: 'https://github.com/docker',
    keyFeatures: ['Reproducible containers', 'Docker Compose multi-service stacks', 'Multi-arch builds'],
    bestFor: ['Consistent local dev environments', 'Containerized microservices'],
    thinkTwiceIf: ['You run lightweight static sites with no local DB dependencies'],
    pros: ['Industry standard', 'Powers local Supabase CLI'],
    cons: ['Docker Desktop memory footprint on macOS'],
    alternatives: ['OrbStack', 'Podman'],
    secondaryTags: ['containers', 'devops', 'local-dev'],
    faq: [
      {
        question: 'Is Docker Desktop free for solo developers and students?',
        answer: 'Yes. Docker Personal is free for individual developers, students, and small businesses under 250 employees and $10M annual revenue.',
      },
      {
        question: 'Why does ARRRY require Docker locally?',
        answer: 'The Supabase CLI runs local PostgreSQL 17, Auth, Storage, and Mailpit inside Docker containers for safe offline testing.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Docker & Compose Review for Web Teams | ARRRY',
    seoDescription: 'Why ARRRY relies on Docker for reproducible local Supabase and full-stack environments.',
  },
  {
    title: 'Next.js',
    slug: 'nextjs',
    categorySlug: 'frameworks-libraries',
    tagline: 'Full-stack React framework with App Router, Server Components, and Server Actions',
    summary:
      'Next.js powers ARRRY with React Server Components, static generation, incremental revalidation, and built-in SEO metadata APIs.',
    reviewBody:
      '## Overview\n\nNext.js App Router lets teams keep data fetching, authorization, and Zod validation on the server while shipping minimal client JavaScript.',
    personalRecommendation:
      'Production-tested core framework powering ARRRY’s marketing site, Resources directory, and admin dashboard.',
    experienceLevel: 'production_tested',
    pricingModel: 'free',
    licenseType: 'MIT',
    pricingNote: 'Free and open-source (MIT); host anywhere Node.js or containers run.',
    startingPrice: 0,
    pricingCurrency: 'USD',
    officialUrl: 'https://nextjs.org',
    documentationUrl: 'https://nextjs.org/docs',
    githubUrl: 'https://github.com/vercel/next.js',
    keyFeatures: ['React Server Components & Server Actions', 'Static, SSG & dynamic SSR', 'Built-in Metadata & Sitemap APIs'],
    bestFor: ['SEO-critical web applications', 'Full-stack TypeScript products'],
    thinkTwiceIf: ['You only need a simple client-side widget without SSR or SEO'],
    pros: ['Strong SEO & routing', 'MIT open-source', 'Server-first security boundaries'],
    cons: ['App Router caching semantics require careful understanding'],
    alternatives: ['Astro', 'Remix / React Router v7'],
    secondaryTags: ['react', 'typescript', 'ssr', 'framework'],
    faq: [
      {
        question: 'Can Next.js be self-hosted outside Vercel?',
        answer: 'Yes. Next.js is MIT-licensed and runs cleanly via `next start` or standalone Docker output on any Node.js host.',
      },
      {
        question: 'Why use App Router Server Components?',
        answer: 'Server Components keep database queries, secrets, and validation on the server while shipping minimal JavaScript to the browser.',
      },
    ],
    affiliateStatusNote: 'Open-source MIT framework; no affiliate programme.',
    seoTitle: 'Next.js App Router Production Review | ARRRY',
    seoDescription: 'Production architecture notes on Next.js App Router, Server Components, and SEO.',
  },
  {
    title: 'Tailwind CSS',
    slug: 'tailwindcss',
    categorySlug: 'frameworks-libraries',
    tagline: 'Utility-first CSS framework with zero-runtime CSS compilation in v4',
    summary:
      'Tailwind CSS v4 compiles minimal utility stylesheets directly from CSS tokens, enabling fast, consistent UI systems.',
    reviewBody:
      '## Overview\n\nTailwind CSS v4 pairs CSS custom properties with utility classes for rapid, accessible, responsive component development.',
    personalRecommendation:
      'Production-tested across every ARRRY public and admin interface.',
    experienceLevel: 'production_tested',
    pricingModel: 'free',
    licenseType: 'MIT',
    pricingNote: 'Free and open-source (MIT). Optional Tailwind Plus UI kits are paid one-time.',
    startingPrice: 0,
    pricingCurrency: 'USD',
    officialUrl: 'https://tailwindcss.com',
    documentationUrl: 'https://tailwindcss.com/docs',
    githubUrl: 'https://github.com/tailwindlabs/tailwindcss',
    keyFeatures: ['CSS-first v4 configuration', 'Tree-shaken tiny CSS bundles', 'Responsive & accessible focus utilities'],
    bestFor: ['Custom design systems', 'Rapid UI engineering'],
    thinkTwiceIf: ['Your team strongly prefers semantic BEM stylesheets without utility classes'],
    pros: ['Zero runtime overhead', 'Works cleanly with CSS tokens', 'MIT licensed'],
    cons: ['Long class lists on complex components'],
    alternatives: ['Vanilla CSS Modules', 'Panda CSS'],
    secondaryTags: ['css', 'design-system', 'ui'],
    faq: [
      {
        question: 'What changed in Tailwind CSS v4?',
        answer: 'Tailwind v4 moves configuration into CSS (`@theme`) with faster compilation and native CSS custom property support.',
      },
      {
        question: 'Is Tailwind CSS free for commercial projects?',
        answer: 'Yes. Tailwind CSS is MIT-licensed and free for personal and commercial products.',
      },
    ],
    affiliateStatusNote: 'Open-source MIT framework; no verified public affiliate programme.',
    seoTitle: 'Tailwind CSS v4 Production Review | ARRRY',
    seoDescription: 'How ARRRY uses Tailwind CSS v4 with CSS design tokens across public and admin UIs.',
  },
  {
    title: 'ChatGPT',
    slug: 'chatgpt',
    categorySlug: 'ai-automation',
    tagline: 'OpenAI conversational AI assistant for coding, synthesis, and research',
    summary:
      'ChatGPT offers multimodal reasoning, code generation, and deep research workflows across free and Plus/Team tiers.',
    reviewBody:
      '## Overview\n\nChatGPT accelerates architectural brainstorming, rubber-duck debugging, and structured documentation drafting when paired with human verification.',
    personalRecommendation:
      'Personally used for rapid ideation, debugging assistance, and structured drafting; always verify generated code independently.',
    experienceLevel: 'personally_used',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free tier available; Plus at $20/month; Team/Business plans from $25/user/month.',
    startingPrice: 20,
    pricingCurrency: 'USD',
    officialUrl: 'https://chatgpt.com',
    documentationUrl: 'https://platform.openai.com/docs',
    githubUrl: null,
    keyFeatures: ['Multimodal text, code, and image reasoning', 'Projects & custom GPTs', 'Team data privacy controls'],
    bestFor: ['Rapid prototyping and research', 'Technical writing assistance'],
    thinkTwiceIf: ['You need deterministic outputs without human code review'],
    pros: ['Broad capability set', 'Strong multimodal support'],
    cons: ['Requires verification for fast-changing APIs'],
    alternatives: ['Claude', 'Gemini'],
    secondaryTags: ['ai', 'llm', 'productivity'],
    faq: [
      {
        question: 'Is ChatGPT free tier sufficient for learning?',
        answer: 'Yes. The free tier covers everyday explanations and drafting, while Plus ($20/mo) raises usage limits and model access.',
      },
      {
        question: 'Should AI-generated code be deployed without review?',
        answer: 'No. Always verify security boundaries, current SDK versions, and edge cases with tests.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'ChatGPT for Developers & Teams | ARRRY',
    seoDescription: 'Practical overview of ChatGPT tiers, capabilities, and caveats for software teams.',
  },
  {
    title: 'Claude',
    slug: 'claude',
    categorySlug: 'ai-automation',
    tagline: 'Anthropic AI assistant known for long-context code review and nuanced writing',
    summary:
      'Claude excels at large-codebase reasoning, structured engineering analysis, and clear technical prose.',
    reviewBody:
      '## Overview\n\nClaude provides large context windows and strong instruction following for refactoring plans, SQL reviews, and technical documentation.',
    personalRecommendation:
      'Personally used as an engineering companion for long-context code analysis, refactoring reviews, and technical writing.',
    experienceLevel: 'personally_used',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Free tier available; Pro starts at $20/month ($17/mo billed annually); Team plans from $25/user/month.',
    startingPrice: 20,
    pricingCurrency: 'USD',
    officialUrl: 'https://claude.ai',
    documentationUrl: 'https://docs.anthropic.com',
    githubUrl: null,
    keyFeatures: ['Large context window', 'Artifacts and coding workflows', 'Strong instruction adherence'],
    bestFor: ['Code review and refactoring', 'Technical architecture analysis'],
    thinkTwiceIf: ['You need built-in image/video generation'],
    pros: ['Clean prose', 'Reliable long-context reasoning'],
    cons: ['Usage caps during peak sessions on lower tiers'],
    alternatives: ['ChatGPT', 'Gemini'],
    secondaryTags: ['ai', 'llm', 'coding'],
    faq: [
      {
        question: 'Where does Claude stand out for engineers?',
        answer: 'Claude handles large multi-file context windows well for refactoring reviews, SQL audits, and structured documentation.',
      },
      {
        question: 'Does Claude have a free plan?',
        answer: 'Yes. A free tier is available with daily message caps; Pro starts at $20/month.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Claude AI for Software Engineering | ARRRY',
    seoDescription: 'Review of Anthropic Claude pricing, strengths in long-context coding, and limitations.',
  },
  {
    title: 'Figma',
    slug: 'figma',
    categorySlug: 'design-media',
    tagline: 'Collaborative UI design, design tokens, and developer handoff platform',
    summary:
      'Figma connects product designers and frontend engineers through shared components, variables, and Dev Mode.',
    reviewBody:
      '## Overview\n\nFigma streamlines wireframing, component libraries, and spacing/color token alignment before writing Tailwind CSS and React components.',
    personalRecommendation:
      'Standard collaborative design tool for aligning UI specs, tokens, and responsive breakpoints.',
    experienceLevel: 'research_based',
    pricingModel: 'freemium',
    licenseType: 'Proprietary SaaS',
    pricingNote: 'Starter free (limited files); Professional ~$16/full seat/month; Organization ~$55/seat/month.',
    startingPrice: 16,
    pricingCurrency: 'USD',
    officialUrl: 'https://www.figma.com',
    documentationUrl: 'https://help.figma.com',
    githubUrl: null,
    keyFeatures: ['Real-time multiplayer UI design', 'Variables & design tokens', 'Dev Mode CSS/measurement handoff'],
    bestFor: ['UI/UX prototyping and design systems', 'Designer-to-developer handoff'],
    thinkTwiceIf: ['You build small internal admin tools directly with existing component primitives'],
    pros: ['Browser-based multiplayer', 'Strong token & component system'],
    cons: ['Per-seat pricing adds up for large teams needing Dev Mode'],
    alternatives: ['Penpot (Open Source)', 'Framer'],
    secondaryTags: ['design', 'ui-ux', 'prototyping'],
    faq: [
      {
        question: 'Is Figma free for students and solo starters?',
        answer: 'Yes. Figma Starter is free for basic files, and verified students/educators can apply for free Education access.',
      },
      {
        question: 'When do teams need paid Figma seats?',
        answer: 'Paid seats are required for shared team libraries, unlimited project files, and full Dev Mode inspection.',
      },
    ],
    affiliateStatusNote: 'No verified public cash affiliate programme.',
    seoTitle: 'Figma Design & Handoff Review | ARRRY',
    seoDescription: 'Overview of Figma Starter, Professional pricing, design tokens, and Dev Mode.',
  },
] as const;
