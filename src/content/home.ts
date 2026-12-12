export const trustIndicators = [
  'End-to-End Development',
  'Design to Deployment',
  'AI-Ready Engineering',
  'Web & Mobile Solutions',
  'Ongoing Technical Support',
] as const;

export interface WhyArrryItem {
  number: string;
  title: string;
  description: string;
}

export const whyArrryItems: readonly WhyArrryItem[] = [
  {
    number: '01',
    title: 'Business-First Thinking',
    description:
      'We clarify user goals, operational constraints, and commercial priorities before choosing frameworks or writing code.',
  },
  {
    number: '02',
    title: 'End-to-End Delivery',
    description:
      'One accountable engineering partner across strategy, UX design, full-stack development, QA testing, and production deployment.',
  },
  {
    number: '03',
    title: 'Modern Engineering',
    description:
      'Clean TypeScript architectures, accessible interfaces, automated checks, and maintainable systems built to scale cleanly.',
  },
  {
    number: '04',
    title: 'Long-Term Partnership',
    description:
      'Structured handover, active monitoring, iterative feature evolution, and coordinated specialist capacity as your product grows.',
  },
] as const;

export interface TechCategory {
  category: string;
  summary: string;
  items: readonly string[];
}

export const technologyEcosystem: readonly TechCategory[] = [
  {
    category: 'Frontend',
    summary: 'Accessible, responsive interfaces engineered for speed and clarity.',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Motion'],
  },
  {
    category: 'Backend & APIs',
    summary: 'Reliable application logic, integrations, and structured services.',
    items: ['Node.js', 'REST APIs', 'GraphQL', 'Python', 'Webhooks'],
  },
  {
    category: 'Mobile',
    summary: 'Cross-platform mobile apps engineered from shared product specs.',
    items: ['React Native', 'Expo', 'Flutter', 'iOS & Android'],
  },
  {
    category: 'AI & Machine Learning',
    summary: 'Practical LLM workflows, retrieval pipelines, and intelligent tools.',
    items: ['LLM Integration', 'RAG Pipelines', 'AI Agents', 'Python ML'],
  },
  {
    category: 'Data & Storage',
    summary: 'Structured relational and document persistence sized to the workload.',
    items: ['PostgreSQL', 'Redis', 'Supabase', 'Object Storage'],
  },
  {
    category: 'Cloud & DevOps',
    summary: 'Automated pipelines, containerization, and production reliability.',
    items: ['Vercel', 'Docker', 'GitHub Actions', 'Cloudflare', 'CI/CD'],
  },
] as const;

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const processSteps: readonly ProcessStep[] = [
  {
    step: '01',
    title: 'Discover',
    description: 'Understand the idea, users, and business goals.',
  },
  {
    step: '02',
    title: 'Plan',
    description: 'Define scope, architecture, and delivery approach.',
  },
  {
    step: '03',
    title: 'Design',
    description: 'Create user experiences and product interfaces.',
  },
  {
    step: '04',
    title: 'Develop',
    description: 'Build frontend, backend, integrations, and infrastructure.',
  },
  {
    step: '05',
    title: 'Test',
    description: 'Validate functionality, security, and performance.',
  },
  {
    step: '06',
    title: 'Launch',
    description: 'Deploy and prepare the product for real users.',
  },
  {
    step: '07',
    title: 'Support',
    description: 'Maintain, improve, and evolve the product.',
  },
] as const;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqItems: readonly FaqItem[] = [
  {
    id: 'services-provided',
    question: 'What services does ARRRY provide?',
    answer:
      'ARRRY delivers software across ten core areas: AI & Machine Learning, Web Development, Mobile App Development, Custom Software, UI/UX & Product Design, Cloud & DevOps, Backend & API Engineering, Automation, Cybersecurity & QA, and ongoing Maintenance & Technical Support.',
  },
  {
    id: 'build-from-scratch',
    question: 'Can ARRRY build a complete product from scratch?',
    answer:
      'Yes. We support the full product lifecycle from initial idea and requirement analysis through UI/UX prototyping, full-stack engineering, QA testing, deployment, and post-launch maintenance.',
  },
  {
    id: 'work-with-existing-team',
    question: 'Can you work alongside an existing development team?',
    answer:
      'Yes. ARRRY can integrate directly with your internal product or engineering team to accelerate specific modules, modernize legacy systems, or coordinate specialist capabilities when a project demands them.',
  },
  {
    id: 'integrate-ai',
    question: 'Can you integrate AI into an existing application?',
    answer:
      'Yes. We design practical AI integrations—including LLM assistants, Retrieval-Augmented Generation (RAG) over your internal knowledge base, and automated agent workflows—built securely around your existing APIs and data boundaries.',
  },
  {
    id: 'ui-ux-before-dev',
    question: 'Do you provide UI/UX design before development begins?',
    answer:
      'Yes. For new products and major redesigns, we establish information architecture, wireframes, design tokens, and interactive prototypes first so engineering builds from validated interface decisions.',
  },
  {
    id: 'modernize-software',
    question: 'Can you modernize existing software or websites?',
    answer:
      'Yes. We audit existing codebases for performance, accessibility, security, and maintainability bottlenecks, then plan phased upgrades or migrations without disrupting active users.',
  },
  {
    id: 'maintenance-support',
    question: 'Do you provide post-launch maintenance and support?',
    answer:
      'Yes. We offer ongoing monitoring, dependency and security updates, bug resolution, performance tuning, and continuous feature development after launch.',
  },
  {
    id: 'project-start',
    question: 'How does a project typically begin?',
    answer:
      'Every engagement begins with a discovery conversation via our project inquiry flow to understand your goals, technical constraints, and priorities, followed by a structured scope and architecture plan.',
  },
  {
    id: 'project-pricing',
    question: 'How is project pricing determined?',
    answer:
      'Pricing depends on scope, technical complexity, integrations, and delivery structure. Rather than offering arbitrary flat estimates before understanding your system, we scope requirements clearly first and share a transparent proposal.',
  },
  {
    id: 'client-stage',
    question: 'Can you work with both early-stage startups and established businesses?',
    answer:
      'Yes. We partner with founders launching first-generation digital products as well as small, medium, and enterprise organizations building custom internal tools, customer platforms, or AI workflows.',
  },
] as const;
