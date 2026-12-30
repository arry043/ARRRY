export interface InitialCollectionCandidate {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  introduction: string;
  icon: string;
  isFeatured: boolean;
  sortOrder: number;
  targetAudience: string;
  internalLinks: Array<{ label: string; href: string }>;
  items: Array<{
    resourceSlug: string;
    sortOrder: number;
    editorialNote: string;
  }>;
  seoTitle: string;
  seoDescription: string;
}

export const INITIAL_6_COLLECTIONS: readonly InitialCollectionCandidate[] = [
  {
    title: 'My Everyday Developer Stack',
    slug: 'everyday-developer-stack',
    subtitle: 'Core tools used across ARRRY full-stack web builds',
    description:
      'The core version control, local runtime, frontend framework, styling system, and Postgres backend used to build and ship ARRRY web applications.',
    introduction:
      'Rather than chasing every new framework, this stack prioritizes predictable TypeScript tooling, SQL-first data integrity, and fast production iteration. Each tool below is verified in the ARRRY platform.',
    icon: 'Layers3',
    isFeatured: true,
    sortOrder: 10,
    targetAudience: 'Full-stack developers and solo founders shipping TypeScript web products',
    internalLinks: [
      { label: 'Modern Web Application Architecture', href: '/blog/modern-web-application-architecture' },
      { label: 'ARRRY Web Platform Case Study', href: '/work/arrry-web-platform' },
    ],
    items: [
      {
        resourceSlug: 'github',
        sortOrder: 10,
        editorialNote: 'Source of truth for pull requests, branch protection, and GitHub Actions CI.',
      },
      {
        resourceSlug: 'docker',
        sortOrder: 20,
        editorialNote: 'Powers reproducible local PostgreSQL and Supabase stacks before deploying remotely.',
      },
      {
        resourceSlug: 'nextjs',
        sortOrder: 30,
        editorialNote: 'App Router handles static marketing pages alongside authenticated server-rendered admin routes.',
      },
      {
        resourceSlug: 'tailwind-css',
        sortOrder: 40,
        editorialNote: 'Utility-first styling paired with CSS design tokens keeps UI consistent across desktop and mobile.',
      },
      {
        resourceSlug: 'supabase',
        sortOrder: 50,
        editorialNote: 'Provides PostgreSQL 17, Row Level Security, Email OTP authentication, and Storage.',
      },
      {
        resourceSlug: 'chatgpt',
        sortOrder: 60,
        editorialNote: 'Optional research and drafting companion; verify all generated code and claims manually.',
      },
    ],
    seoTitle: 'My Everyday Developer Stack — Full-Stack Toolkit | ARRRY',
    seoDescription:
      'Core developer stack including GitHub, Docker, Next.js, Tailwind CSS, Supabase, and AI workflows used to build ARRRY.',
  },
  {
    title: 'Full-Stack Development Essentials',
    slug: 'full-stack-development-essentials',
    subtitle: 'End-to-end architecture from UI tokens to serverless Postgres',
    description:
      'Essential frontend, styling, database, container, and Git collaboration tools for building modern full-stack web applications.',
    introduction:
      'A practical foundation for developers moving from prototype to production: TypeScript UI with Next.js and Tailwind CSS, relational data with Supabase or Neon, local parity with Docker, and CI via GitHub.',
    icon: 'Code2',
    isFeatured: true,
    sortOrder: 20,
    targetAudience: 'Full-stack engineers, technical founders, and freelancers',
    internalLinks: [
      { label: 'Web Development Services', href: '/services/web-development' },
      { label: 'API Design and Backend Engineering', href: '/blog/api-design-and-backend-engineering' },
    ],
    items: [
      {
        resourceSlug: 'nextjs',
        sortOrder: 10,
        editorialNote: 'Unified React Server Components, App Router, and Route Handlers.',
      },
      {
        resourceSlug: 'tailwind-css',
        sortOrder: 20,
        editorialNote: 'Fast, maintainable styling with zero runtime CSS overhead.',
      },
      {
        resourceSlug: 'supabase',
        sortOrder: 30,
        editorialNote: 'Best when you want PostgreSQL plus Auth and Storage in one platform.',
      },
      {
        resourceSlug: 'neon',
        sortOrder: 40,
        editorialNote: 'Strong serverless PostgreSQL alternative when you want database branching without BaaS.',
      },
      {
        resourceSlug: 'docker',
        sortOrder: 50,
        editorialNote: 'Keeps local services consistent across contributors and CI.',
      },
      {
        resourceSlug: 'github',
        sortOrder: 60,
        editorialNote: 'Code review, Actions workflows, and release traceability.',
      },
    ],
    seoTitle: 'Full-Stack Development Essentials for Modern Web Apps | ARRRY',
    seoDescription:
      'Essential tools for full-stack TypeScript development: Next.js, Tailwind CSS, Supabase, Neon, Docker, and GitHub.',
  },
  {
    title: 'Hosting and Deployment Tools',
    slug: 'hosting-deployment-tools',
    subtitle: 'Managed frontend clouds, container hosts, and edge DNS',
    description:
      'Compare frontend deployment platforms, full-stack container hosts, and DNS/edge security providers for web applications.',
    introduction:
      'Choosing a host depends on whether your workload is static/SSR frontend (Vercel), persistent containers and workers (Render), or edge DNS and WAF protection (Cloudflare).',
    icon: 'Cloud',
    isFeatured: false,
    sortOrder: 30,
    targetAudience: 'Developers and teams deploying production web apps and APIs',
    internalLinks: [
      { label: 'Cloud & DevOps Services', href: '/services/cloud-devops' },
      { label: 'Cloud & DevOps for Growing Products', href: '/blog/cloud-devops-for-growing-products' },
    ],
    items: [
      {
        resourceSlug: 'vercel',
        sortOrder: 10,
        editorialNote: 'Best-in-class Next.js preview deployments; remember Pro is required for commercial sites.',
      },
      {
        resourceSlug: 'render',
        sortOrder: 20,
        editorialNote: 'Straightforward alternative for long-running Node/Python APIs, cron jobs, and Docker services.',
      },
      {
        resourceSlug: 'cloudflare',
        sortOrder: 30,
        editorialNote: 'Reliable authoritative DNS, SSL/TLS, and edge protection in front of any origin.',
      },
      {
        resourceSlug: 'docker',
        sortOrder: 40,
        editorialNote: 'Portable container packaging so you are never locked into a single PaaS.',
      },
    ],
    seoTitle: 'Hosting and Deployment Tools for Developers | ARRRY',
    seoDescription:
      'Compare Vercel, Render, Cloudflare, and Docker for deploying Next.js apps, backend services, and edge DNS.',
  },
  {
    title: 'Backend and Database Essentials',
    slug: 'backend-database-essentials',
    subtitle: 'PostgreSQL, serverless Redis, transactional email, and media delivery',
    description:
      'Core backend infrastructure covering relational databases, rate limiting, transactional email delivery, and media optimization.',
    introduction:
      'Production backends rarely need a dozen microservices. Combining managed PostgreSQL, Redis rate limiting, reliable SMTP/API email, and a media CDN covers 90% of SaaS and client platforms.',
    icon: 'Database',
    isFeatured: false,
    sortOrder: 40,
    targetAudience: 'Backend engineers and full-stack product builders',
    internalLinks: [
      { label: 'Backend & API Engineering', href: '/services/backend-api-engineering' },
      { label: 'API Design and Backend Engineering', href: '/blog/api-design-and-backend-engineering' },
    ],
    items: [
      {
        resourceSlug: 'supabase',
        sortOrder: 10,
        editorialNote: 'Primary PostgreSQL + Auth + Storage backbone with strict RLS.',
      },
      {
        resourceSlug: 'neon',
        sortOrder: 20,
        editorialNote: 'Serverless Postgres with copy-on-write branching for preview environments.',
      },
      {
        resourceSlug: 'upstash',
        sortOrder: 30,
        editorialNote: 'HTTP-based serverless Redis suited to edge and serverless rate limiting.',
      },
      {
        resourceSlug: 'resend',
        sortOrder: 40,
        editorialNote: 'Clean transactional email API and custom SMTP with straightforward DNS verification.',
      },
      {
        resourceSlug: 'cloudinary',
        sortOrder: 50,
        editorialNote: 'On-the-fly image/video resizing and format optimization when media volume grows.',
      },
    ],
    seoTitle: 'Backend and Database Essentials for SaaS & Web Apps | ARRRY',
    seoDescription:
      'Managed PostgreSQL, serverless Redis, transactional email, and media CDN tools: Supabase, Neon, Upstash, Resend, and Cloudinary.',
  },
  {
    title: 'AI Tools for Developers',
    slug: 'ai-tools-for-developers',
    subtitle: 'Practical LLM assistants for engineering, architecture, and research',
    description:
      'How general-purpose and long-context AI assistants compare for code review, architecture brainstorming, and technical writing.',
    introduction:
      'AI assistants speed up boilerplate, SQL debugging, and documentation synthesis, but every architectural decision and security boundary still requires human verification.',
    icon: 'Sparkles',
    isFeatured: false,
    sortOrder: 50,
    targetAudience: 'Software developers, technical writers, and AI builders',
    internalLinks: [
      { label: 'Practical AI in Software Products', href: '/blog/practical-ai-in-software-products' },
      { label: 'AI & Machine Learning Services', href: '/services/ai-machine-learning' },
    ],
    items: [
      {
        resourceSlug: 'chatgpt',
        sortOrder: 10,
        editorialNote: 'Versatile for quick debugging, multimodal brainstorming, and structured drafts.',
      },
      {
        resourceSlug: 'claude',
        sortOrder: 20,
        editorialNote: 'Strong for long-context codebase reasoning, refactoring plans, and clear technical prose.',
      },
    ],
    seoTitle: 'AI Tools for Software Developers — Practical Comparison | ARRRY',
    seoDescription:
      'Practical comparison of ChatGPT and Claude for software engineering, code review, and technical documentation.',
  },
  {
    title: 'Free and Freemium Tools for Students',
    slug: 'free-tools-for-students',
    subtitle: 'Zero-cost starting stack with honest free-tier limits explained',
    description:
      'Verified free and freemium tools computer science students and beginners can use to build real portfolio projects without upfront cost.',
    introduction:
      'You do not need paid infrastructure to build impressive full-stack portfolio projects. Each tool below offers a genuine free or open-source tier—just note the documented inactivity, bandwidth, or non-commercial limits.',
    icon: 'GraduationCap',
    isFeatured: true,
    sortOrder: 60,
    targetAudience: 'Computer science students, bootcamp learners, and early-career developers',
    internalLinks: [
      { label: 'Mobile App Planning Guide', href: '/blog/mobile-app-planning-guide' },
      { label: 'UI/UX Design for Software Products', href: '/blog/ui-ux-design-for-software-products' },
    ],
    items: [
      {
        resourceSlug: 'github',
        sortOrder: 10,
        editorialNote: 'Free repositories, Actions minutes, and GitHub Student Developer Pack benefits.',
      },
      {
        resourceSlug: 'nextjs',
        sortOrder: 20,
        editorialNote: 'MIT-licensed framework free for personal, academic, and commercial projects.',
      },
      {
        resourceSlug: 'tailwind-css',
        sortOrder: 30,
        editorialNote: 'MIT-licensed styling framework with zero subscription cost.',
      },
      {
        resourceSlug: 'supabase',
        sortOrder: 40,
        editorialNote: '2 free Postgres projects (note: free projects pause after 7 days of inactivity).',
      },
      {
        resourceSlug: 'cloudflare',
        sortOrder: 50,
        editorialNote: 'Free DNS, SSL, and Cloudflare Pages for student portfolios.',
      },
      {
        resourceSlug: 'figma',
        sortOrder: 60,
        editorialNote: 'Free Starter plan (and Education verification) for UI wireframing.',
      },
    ],
    seoTitle: 'Free and Freemium Tools for Computer Science Students | ARRRY',
    seoDescription:
      'Curated free and freemium developer tools for CS students: GitHub, Next.js, Tailwind CSS, Supabase, Cloudflare, and Figma.',
  },
] as const;
