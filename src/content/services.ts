import type { Metadata } from 'next';
import {
  getServiceBySlug,
  isServiceSlug,
  serviceCategories,
  type ServiceCategory,
  type ServiceSlug,
} from '@/config/services';
import { siteConfig } from '@/config/site';
import { createPageMetadata } from '@/lib/metadata';
import { organizationId } from '@/lib/structured-data';

export interface ServiceSubservice {
  id: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface ServiceTechGroup {
  category: string;
  items: readonly string[];
}

export interface ServiceUseCase {
  scenario: string;
  problem: string;
  solution: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ServiceFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ServiceIntroductionContent {
  summary: string;
  problemsAddressed: readonly string[];
  whenToConsider: readonly string[];
  whatArrryDelivers: string;
}

export type ServiceHeroVariant = 'dark-core' | 'light-editorial' | 'soft-architectural';
export type ServiceSectionLayout = 'spotlight' | 'grid' | 'numbered';

export interface ServiceDetailContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroDescription: string;
  heroVariant: ServiceHeroVariant;
  subservicesLayout: ServiceSectionLayout;
  introduction: ServiceIntroductionContent;
  subservices: readonly ServiceSubservice[];
  capabilities: readonly string[];
  deliverables: readonly string[];
  technologies: readonly ServiceTechGroup[];
  useCases: readonly ServiceUseCase[];
  process: readonly ServiceProcessStep[];
  faq: readonly ServiceFaqItem[];
  ctaDescription: string;
}

export interface ServicePageData extends ServiceCategory, ServiceDetailContent {}

export const serviceDetailsBySlug: Record<ServiceSlug, ServiceDetailContent> = {
  'ai-machine-learning': {
    heroEyebrow: 'CORE SERVICE · INTELLIGENT SYSTEMS',
    heroHeadline: 'Put Practical AI Into Production Workflows.',
    heroDescription:
      'Design and integrate LLM applications, Retrieval-Augmented Generation (RAG) pipelines, AI assistants, and predictive workflows anchored in your real data boundaries.',
    heroVariant: 'dark-core',
    subservicesLayout: 'spotlight',
    introduction: {
      summary:
        'AI & Machine Learning at ARRRY focuses on building usable software systems—not isolated experiments. We connect language models, retrieval indexing, and structured data pipelines directly into the applications and internal workflows your team already relies on.',
      problemsAddressed: [
        'Teams spending hours searching across scattered documents, support notes, and internal policies.',
        'Customer or staff inquiries requiring repetitive triage, summarization, or structured data extraction.',
        'Off-the-shelf AI tools that lack access control, auditability, or integration with existing APIs.',
      ],
      whenToConsider: [
        'You have a clear repetitive knowledge or classification bottleneck with structured or semi-structured data.',
        'You want to add conversational search, document Q&A, or guarded agent workflows inside a web or custom product.',
        'You need human-in-the-loop review rather than unchecked autonomous outputs.',
      ],
      whatArrryDelivers:
        'ARRRY engineers end-to-end AI application layers: data indexing and retrieval pipelines, prompt and tool orchestration, backend API integration, evaluation harnesses, and clean user interfaces with transparent source citations and fallback states.',
    },
    subservices: [
      {
        id: 'ai-app-dev',
        title: 'AI Application Development',
        description:
          'Full-stack web and internal products built around language models, structured outputs, and human review flows.',
        deliverable: 'Production web interface + orchestrated AI backend',
      },
      {
        id: 'llm-integration',
        title: 'LLM Integration & Orchestration',
        description:
          'Reliable API integration with model routing, schema-validated responses, token budgeting, and fallback handling.',
        deliverable: 'Typed model gateway and prompt pipeline',
      },
      {
        id: 'rag-pipelines',
        title: 'Retrieval-Augmented Generation (RAG)',
        description:
          'Document chunking, metadata filtering, vector indexing, and citation-backed retrieval over approved knowledge bases.',
        deliverable: 'Indexed retrieval pipeline with source attribution',
      },
      {
        id: 'ai-assistants',
        title: 'AI Assistants & Chatbots',
        description:
          'Context-aware customer support and internal staff assistants connected safely to authenticated product actions.',
        deliverable: 'Interactive assistant UI with guarded tool calls',
      },
      {
        id: 'document-intelligence',
        title: 'Document Intelligence & Extraction',
        description:
          'Automated parsing, summarization, and structured JSON extraction from PDFs, tickets, and operational forms.',
        deliverable: 'Validated extraction workflow and review queue',
      },
      {
        id: 'ai-workflows',
        title: 'AI Workflow Integration',
        description:
          'Embedding classification, drafting, and routing steps into CRM, ticketing, or operations pipelines with oversight.',
        deliverable: 'Event-driven AI step modules with audit logs',
      },
      {
        id: 'predictive-analytics',
        title: 'Predictive Analytics & ML Integration',
        description:
          'Integrating statistical and machine learning models built in Python into application dashboards and decision flows.',
        deliverable: 'Model inference endpoint and insight dashboard',
      },
      {
        id: 'recommendation-systems',
        title: 'Intelligent Search & Recommendations',
        description:
          'Semantic search and ranking workflows tailored to catalogs, knowledge directories, and multi-attribute filtering.',
        deliverable: 'Hybrid keyword + semantic search endpoint',
      },
    ],
    capabilities: [
      'AI solution architecture and feasibility scoping',
      'Document ingestion, chunking, and retrieval indexing',
      'Structured prompt design and schema-enforced outputs',
      'Role-aware context retrieval and permission boundaries',
      'Model/API integration with graceful error and timeout handling',
      'Evaluation test sets for response consistency and grounding',
    ],
    deliverables: [
      'System architecture and data-flow specification',
      'Retrieval & indexing pipeline with metadata filters',
      'Backend AI orchestration API with Zod output validation',
      'Frontend assistant or review interface',
      'Prompt versioning and evaluation test harness',
      'Operational documentation for ongoing model updates',
    ],
    technologies: [
      {
        category: 'AI & Orchestration',
        items: ['LLM APIs', 'RAG Pipelines', 'Structured Outputs', 'Prompt Orchestration'],
      },
      {
        category: 'ML & Data Processing',
        items: ['Python', 'Vector Indexing', 'Document Parsing'],
      },
      {
        category: 'Application Stack',
        items: ['TypeScript', 'Next.js', 'Node.js', 'PostgreSQL'],
      },
    ],
    useCases: [
      {
        scenario: 'Internal Knowledge Assistant',
        problem:
          'Onboarding staff and support agents lose time hunting through policy PDFs, release notes, and engineering wikis.',
        solution:
          'An authenticated RAG assistant indexes approved internal documents and returns concise answers with direct section references.',
      },
      {
        scenario: 'Document Question-Answering & Triage',
        problem:
          'Operations teams manually read incoming briefs, vendor forms, or support requests to extract key fields.',
        solution:
          'A document intelligence pipeline extracts structured fields into a review screen where staff confirm before saving.',
      },
      {
        scenario: 'Customer Support Co-Pilot',
        problem:
          'Support teams answer repetitive product questions across overlapping documentation and ticket histories.',
        solution:
          'An integrated co-pilot drafts grounded replies using verified help articles while keeping human approval in the loop.',
      },
      {
        scenario: 'Semantic Catalog & Resource Search',
        problem:
          'Exact keyword search misses relevant records when users describe needs in natural language.',
        solution:
          'Hybrid semantic and attribute filtering surfaces relevant matches alongside traditional structured filters.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Problem Discovery',
        description: 'Identify where AI adds concrete workflow value versus deterministic code.',
      },
      {
        step: '02',
        title: 'Data & Context Assessment',
        description: 'Audit source documents, access permissions, privacy boundaries, and quality.',
      },
      {
        step: '03',
        title: 'Solution Architecture',
        description: 'Design retrieval strategy, model routing, fallback rules, and review UX.',
      },
      {
        step: '04',
        title: 'Model & API Integration',
        description: 'Build indexing pipelines, structured prompts, and secure application endpoints.',
      },
      {
        step: '05',
        title: 'Evaluation & Guardrails',
        description: 'Test grounding, edge cases, latency behavior, and failure fallbacks.',
      },
      {
        step: '06',
        title: 'Deployment & Iteration',
        description: 'Ship to production with logging and refine retrieval based on real usage.',
      },
    ],
    faq: [
      {
        id: 'ai-what-includes',
        question: 'What does ARRRY’s AI & Machine Learning service include?',
        answer:
          'We handle scoping, architecture, data preparation, RAG retrieval pipelines, LLM API integration, custom web/internal interfaces, and evaluation checks so AI fits reliably into a real product.',
      },
      {
        id: 'ai-existing-app',
        question: 'Can you add AI features to an existing website or application?',
        answer:
          'Yes. Most engagements integrate AI capabilities into existing backends, databases, or customer portals via clean API boundaries without rewriting your entire product.',
      },
      {
        id: 'ai-data-control',
        question: 'How do you keep AI responses grounded in our business data?',
        answer:
          'We use retrieval pipelines with metadata filtering, structured output schemas, citation display, and human review steps where accuracy matters, rather than relying on ungrounded model memory.',
      },
      {
        id: 'ai-accuracy-guarantees',
        question: 'Can AI guarantee 100% accuracy without human oversight?',
        answer:
          'No probabilistic AI system can guarantee zero errors. We design interfaces with clear confidence cues, source references, and human-in-the-loop checkpoints for high-stakes actions.',
      },
      {
        id: 'ai-how-start',
        question: 'What should we prepare before starting an AI project?',
        answer:
          'Share the workflow you want to improve, sample documents or inputs, and where the output needs to live. We help determine whether RAG, structured extraction, or simpler automation fits best.',
      },
    ],
    ctaDescription:
      'Share your workflow, data sources, and product goals. We will help define a practical, grounded AI architecture.',
  },

  'web-development': {
    heroEyebrow: 'WEB ENGINEERING · APPLICATIONS & PLATFORMS',
    heroHeadline: 'Websites and Web Apps Built for Speed and Clarity.',
    heroDescription:
      'From editorial company websites to full-stack SaaS platforms and customer portals, ARRRY engineers responsive, accessible web products built to evolve cleanly.',
    heroVariant: 'light-editorial',
    subservicesLayout: 'grid',
    introduction: {
      summary:
        'Your web presence is often the primary interface between your business and your users. ARRRY designs and builds modern websites and full-stack web applications with clean React/Next.js architecture, semantic HTML, and thoughtful performance engineering.',
      problemsAddressed: [
        'Slow, brittle websites that struggle on mobile devices or fail to convert visitors.',
        'SaaS ideas or customer portals bottlenecked by inconsistent UI state and tangled codebases.',
        'Legacy web interfaces that are difficult to maintain, update, or integrate with APIs.',
      ],
      whenToConsider: [
        'You are launching a new SaaS platform, business website, or digital product.',
        'Your existing site needs a structural redesign, faster page loads, and modern SEO foundations.',
        'You need a dedicated web dashboard, booking system, or authenticated customer portal.',
      ],
      whatArrryDelivers:
        'We deliver responsive, server-rendered or hybrid Next.js applications backed by strict TypeScript, reusable UI component libraries, clean API integrations, and production-verified accessibility.',
    },
    subservices: [
      {
        id: 'business-websites',
        title: 'Custom Business Websites',
        description:
          'Editorial company websites engineered for brand credibility, fast loading, and organic search clarity.',
        deliverable: 'Responsive multi-page site with SEO metadata',
      },
      {
        id: 'saas-platforms',
        title: 'SaaS Product Development',
        description:
          'Multi-view web applications with authentication, role-aware navigation, billing hooks, and clean state flows.',
        deliverable: 'Full-stack SaaS web application',
      },
      {
        id: 'dashboards-portals',
        title: 'Admin Panels & Customer Portals',
        description:
          'Structured operational views for managing accounts, orders, analytics, and self-service workflows.',
        deliverable: 'Role-protected dashboard interface',
      },
      {
        id: 'ecommerce-web',
        title: 'E-Commerce & Booking Platforms',
        description:
          'Custom storefronts, catalog filtering, checkout integrations, and scheduling workflows tailored to your rules.',
        deliverable: 'Conversion-focused web storefront or booking app',
      },
      {
        id: 'pwa-apps',
        title: 'Progressive Web Apps (PWA)',
        description:
          'Installable web experiences designed for resilient mobile-browser performance and clean offline states.',
        deliverable: 'Mobile-optimized progressive web client',
      },
      {
        id: 'website-modernization',
        title: 'Website Redesign & Performance Optimization',
        description:
          'Refactoring sluggish frontends into clean, accessible, component-driven interfaces without losing SEO equity.',
        deliverable: 'Modernized codebase with Core Web Vitals checks',
      },
    ],
    capabilities: [
      'Responsive layout engineering across mobile, tablet, and desktop',
      'Server-side rendering (SSR) and static pre-rendering with App Router',
      'Reusable TypeScript component libraries aligned to design tokens',
      'Authentication, session guards, and role-based route protection',
      'REST/GraphQL API integration and form validation',
      'Semantic HTML, WCAG 2.2 AA accessibility, and technical SEO',
    ],
    deliverables: [
      'Responsive Next.js / React application repository',
      'Reusable UI component system and token configuration',
      'Authenticated portal or dashboard views (where scoped)',
      'SEO metadata, sitemap, robots, and Open Graph setup',
      'Automated unit/component checks and build verification',
    ],
    technologies: [
      {
        category: 'Frontend Architecture',
        items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Motion'],
      },
      {
        category: 'Validation & State',
        items: ['Zod', 'App Router SSR', 'Semantic HTML / ARIA'],
      },
      {
        category: 'Integration & Hosting',
        items: ['REST APIs', 'GraphQL', 'PostgreSQL', 'Vercel'],
      },
    ],
    useCases: [
      {
        scenario: 'SaaS MVP Launch',
        problem:
          'A startup needs to move from validated wireframes to a production web application with clean onboarding and dashboards.',
        solution:
          'ARRRY builds a modular Next.js application with typed API contracts, reusable UI components, and responsive workflows.',
      },
      {
        scenario: 'Company Website Modernization',
        problem:
          'An established business outgrew a slow template site that poorly explains its services on mobile.',
        solution:
          'We craft a fast, editorial website with clear service architecture, structured metadata, and refined motion.',
      },
      {
        scenario: 'Self-Service Client Portal',
        problem:
          'Customers rely on manual emails to request updates, download records, or manage service preferences.',
        solution:
          'A dedicated authenticated portal surfaces live records, status tracking, and validated request forms.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Requirements & Sitemap',
        description: 'Clarify user journeys, page hierarchy, data needs, and technical scope.',
      },
      {
        step: '02',
        title: 'UX & System Architecture',
        description: 'Define layout grids, component boundaries, rendering strategy, and API contracts.',
      },
      {
        step: '03',
        title: 'Interface Development',
        description: 'Build responsive views, design tokens, accessible controls, and purposeful motion.',
      },
      {
        step: '04',
        title: 'Backend & API Integration',
        description: 'Connect authentication, persistence, form handlers, and external services.',
      },
      {
        step: '05',
        title: 'Cross-Viewport QA',
        description: 'Verify behavior from 320px to 1920px, keyboard navigation, and bundle performance.',
      },
      {
        step: '06',
        title: 'Production Deployment',
        description: 'Configure environment variables, security headers, SEO routes, and launch checks.',
      },
    ],
    faq: [
      {
        id: 'web-difference-site-app',
        question: 'Do you build both marketing websites and complex web applications?',
        answer:
          'Yes. We build editorial company websites as well as authenticated SaaS platforms, customer portals, booking tools, and multi-role admin dashboards.',
      },
      {
        id: 'web-seo-ready',
        question: 'How do you handle SEO and page speed?',
        answer:
          'We use semantic HTML, server-rendered or statically generated Next.js routes, unique metadata and canonical tags, optimized images/fonts, and minimal client JavaScript.',
      },
      {
        id: 'web-redesign',
        question: 'Can you upgrade an existing website instead of starting over?',
        answer:
          'Yes. We can audit an existing web application, preserve working URLs and content, and incrementally modernize the frontend architecture or backend integrations.',
      },
      {
        id: 'web-mobile-responsive',
        question: 'How are mobile and tablet screens handled?',
        answer:
          'Every layout is built mobile-first and verified across small phones, tablets, laptops, and wide desktop screens with touch-friendly controls and zero horizontal overflow.',
      },
      {
        id: 'web-start',
        question: 'What do we need to begin a web development project?',
        answer:
          'An overview of your audience, core pages or workflows, and any existing brand assets or APIs. If design is not ready yet, we can pair Web Development with our UI/UX Design service.',
      },
    ],
    ctaDescription:
      'Tell us whether you are launching a new web product, portal, or company site—we will scope the right architecture.',
  },

  'mobile-app-development': {
    heroEyebrow: 'MOBILE ENGINEERING · iOS & ANDROID',
    heroHeadline: 'Mobile Experiences Connected to Your Product.',
    heroDescription:
      'Design and build cross-platform iOS and Android applications with fluid navigation, resilient API connectivity, and touch-first ergonomics.',
    heroVariant: 'light-editorial',
    subservicesLayout: 'grid',
    introduction: {
      summary:
        'Mobile users expect fast interactions, clear navigation, and dependable offline or spotty-network handling. ARRRY builds cross-platform mobile applications that share clean business logic while respecting native iOS and Android interaction patterns.',
      problemsAddressed: [
        'Web-only products whose users need on-the-go access, camera/device workflows, or quick mobile check-ins.',
        'Maintaining separate iOS and Android codebases that double engineering cost and drift out of sync.',
        'Mobile apps slowed down by fragile API error states or inconsistent navigation.',
      ],
      whenToConsider: [
        'Your customers, field staff, or marketplace users interact primarily from smartphones.',
        'You want a unified codebase for iOS and Android without sacrificing responsive performance.',
        'You need both the mobile client and its supporting backend APIs engineered together.',
      ],
      whatArrryDelivers:
        'ARRRY delivers structured React Native, Expo, or Flutter mobile applications integrated with secure authentication, backend APIs, push notification hooks where supported, and release-ready build pipelines.',
    },
    subservices: [
      {
        id: 'cross-platform',
        title: 'Cross-Platform App Development',
        description:
          'Unified iOS and Android applications engineered from shared TypeScript or Dart foundations for maintainable releases.',
        deliverable: 'Cross-platform iOS & Android codebase',
      },
      {
        id: 'react-native-expo',
        title: 'React Native & Expo Applications',
        description:
          'Modern React Native apps utilizing Expo tooling for fast iteration, clean navigation stacks, and native modules.',
        deliverable: 'Expo / React Native mobile application',
      },
      {
        id: 'flutter-apps',
        title: 'Flutter Applications',
        description:
          'Custom cross-platform UI experiences built in Flutter when bespoke rendering or existing Dart teams are preferred.',
        deliverable: 'Flutter mobile client architecture',
      },
      {
        id: 'mobile-auth-api',
        title: 'Mobile Authentication & API Sync',
        description:
          'Token-based auth flows, optimistic UI states, pagination, and resilient retry handling over mobile networks.',
        deliverable: 'Authenticated mobile API client layer',
      },
      {
        id: 'push-notifications',
        title: 'Notification & Real-Time Workflows',
        description:
          'Integrating transactional alerts, deep links, and activity feeds when backend notification services are configured.',
        deliverable: 'Deep-linking and notification integration',
      },
      {
        id: 'mobile-upgrades',
        title: 'App Maintenance & SDK Upgrades',
        description:
          'Updating React Native, Expo, or dependency versions, resolving device layout issues, and refining performance.',
        deliverable: 'Stabilized mobile build & upgrade plan',
      },
    ],
    capabilities: [
      'Touch-first mobile UI architecture and gesture-safe navigation',
      'Cross-platform state management and local caching',
      'Secure token storage and API authentication flows',
      'Deep linking, form validation, and error-recovery states',
      'Device-size adaptation across compact and large phones',
      'Release preparation and build configuration support',
    ],
    deliverables: [
      'Cross-platform mobile application source repository',
      'Navigation architecture and reusable mobile UI components',
      'Typed API integration and authentication client',
      'Build profiles and environment configuration',
      'Testing checklist across mobile screen sizes',
    ],
    technologies: [
      {
        category: 'Mobile Frameworks',
        items: ['React Native', 'Expo', 'Flutter', 'TypeScript'],
      },
      {
        category: 'Connectivity & Backend',
        items: ['REST APIs', 'GraphQL', 'Node.js', 'PostgreSQL'],
      },
    ],
    useCases: [
      {
        scenario: 'Customer Companion App',
        problem:
          'Customers want quick access to bookings, order updates, and account actions without logging into a desktop browser.',
        solution:
          'A focused React Native app surfaces core account actions, status tracking, and push-ready notifications.',
      },
      {
        scenario: 'Field Operations & Productivity Tool',
        problem:
          'On-site teams capture updates on paper or spreadsheets before manually re-entering data back at the office.',
        solution:
          'A mobile workflow app guides structured data capture with clear validation and syncs directly to the central API.',
      },
      {
        scenario: 'Two-Sided Service Marketplace',
        problem:
          'Buyers and providers need separate mobile workflows backed by one shared reservation and messaging backend.',
        solution:
          'Role-aware mobile screens connect to a single backend API with clean state transitions and permissions.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Product & Device Scope',
        description: 'Define target platforms, core user flows, offline expectations, and device needs.',
      },
      {
        step: '02',
        title: 'Mobile UX & Navigation',
        description: 'Design thumb-friendly screens, tab/stack flows, and loading/empty states.',
      },
      {
        step: '03',
        title: 'Client Architecture',
        description: 'Set up React Native/Expo or Flutter structure, tokens, and state patterns.',
      },
      {
        step: '04',
        title: 'API & Auth Integration',
        description: 'Connect backend endpoints, secure session handling, and error boundaries.',
      },
      {
        step: '05',
        title: 'Device Testing & Polish',
        description: 'Verify layout ergonomics, reduced motion, network drops, and edge cases.',
      },
      {
        step: '06',
        title: 'Release Preparation',
        description: 'Prepare store-ready builds, environment configs, and handover documentation.',
      },
    ],
    faq: [
      {
        id: 'mobile-cross-vs-native',
        question: 'Why does ARRRY frequently recommend React Native or Expo?',
        answer:
          'React Native with Expo lets businesses ship both iOS and Android from one shared TypeScript codebase, speeding up iteration while keeping native navigation and strong performance.',
      },
      {
        id: 'mobile-backend-included',
        question: 'Can ARRRY also build the backend API for our mobile app?',
        answer:
          'Yes. We regularly pair Mobile App Development with Backend & API Engineering so the mobile screens, authentication, and database models evolve together cleanly.',
      },
      {
        id: 'mobile-store-submission',
        question: 'Do you help prepare apps for App Store and Google Play release?',
        answer:
          'We prepare production build configurations, store metadata checklists, and release documentation for your Apple Developer and Google Play Console accounts.',
      },
      {
        id: 'mobile-existing-app',
        question: 'Can you improve or upgrade an existing mobile application?',
        answer:
          'Yes. We can audit an existing React Native or Flutter project, resolve dependency or layout bottlenecks, and add new features carefully.',
      },
      {
        id: 'mobile-start',
        question: 'How do we kick off a mobile app project?',
        answer:
          'Share your core user journeys, whether an API already exists, and target platforms. We will map the initial MVP scope and architecture.',
      },
    ],
    ctaDescription:
      'Planning an iOS and Android product? Share your core mobile workflows and whether a backend already exists.',
  },

  'custom-software': {
    heroEyebrow: 'TAILORED SYSTEMS · BUSINESS PLATFORMS',
    heroHeadline: 'Software Shaped Around How Your Business Operates.',
    heroDescription:
      'Replace fragmented spreadsheets and rigid off-the-shelf tools with custom operations platforms, internal dashboards, management systems, and connected portals.',
    heroVariant: 'soft-architectural',
    subservicesLayout: 'numbered',
    introduction: {
      summary:
        'Off-the-shelf SaaS tools work well until your approval paths, pricing rules, or inventory logic no longer fit generic templates. ARRRY builds custom software systems designed around your actual operational model.',
      problemsAddressed: [
        'Teams stitching together multiple spreadsheets, emails, and disconnected tools for daily operations.',
        'Per-seat software subscriptions that force awkward workarounds for core business rules.',
        'Legacy internal tools that lack role permissions, audit visibility, or modern browser access.',
      ],
      whenToConsider: [
        'Your team spends significant time manually reconciling data across tools.',
        'Off-the-shelf CRM, ERP, or scheduling products cannot support your domain rules.',
        'You need a unified internal workspace or multi-tenant platform you own outright.',
      ],
      whatArrryDelivers:
        'ARRRY designs and engineers modular custom software: normalized databases, role-based access control, tailored dashboards, third-party integrations, and clean migration paths from spreadsheets or legacy tools.',
    },
    subservices: [
      {
        id: 'business-management',
        title: 'Custom Business Management Systems',
        description:
          'Unified platforms coordinating orders, schedules, approvals, and operational reporting in one place.',
        deliverable: 'Role-based operational web platform',
      },
      {
        id: 'crm-erp-platforms',
        title: 'Tailored CRM & Operations Platforms',
        description:
          'Customer, pipeline, and fulfillment modules built around your exact lifecycle stages and data fields.',
        deliverable: 'Custom CRM / operations module suite',
      },
      {
        id: 'inventory-order',
        title: 'Inventory & Order Management',
        description:
          'Real-time stock tracking, supplier workflows, invoicing hooks, and multi-location status visibility.',
        deliverable: 'Transactional inventory & order system',
      },
      {
        id: 'internal-tools',
        title: 'Internal Tools & Admin Consoles',
        description:
          'Focused back-office interfaces enabling support, finance, and ops teams to act safely and quickly.',
        deliverable: 'Internal admin console with audit trails',
      },
      {
        id: 'customer-portals',
        title: 'Partner & Customer Portals',
        description:
          'External-facing workspaces where clients submit requests, review records, and track deliverables.',
        deliverable: 'Authenticated external partner portal',
      },
      {
        id: 'legacy-modernization',
        title: 'Legacy Software Modernization',
        description:
          'Phased replacement or wrapping of aging software systems into maintainable cloud-ready architectures.',
        deliverable: 'Incremental modernization plan & new modules',
      },
    ],
    capabilities: [
      'Operational workflow mapping and domain data modeling',
      'Role-based access control (RBAC) and permission boundaries',
      'Relational database design with transactional integrity',
      'Multi-module dashboard architecture and queue management',
      'Third-party ERP, payment, and messaging integrations',
      'Phased data import and migration support',
    ],
    deliverables: [
      'Domain architecture and relational database schema',
      'Custom web application with modular feature areas',
      'Role and permission management layer',
      'Integration adapters for existing business tools',
      'Automated validation tests and technical documentation',
    ],
    technologies: [
      {
        category: 'Application Layer',
        items: ['TypeScript', 'Next.js', 'React', 'Node.js'],
      },
      {
        category: 'Data & Validation',
        items: ['PostgreSQL', 'Redis', 'Zod', 'REST APIs'],
      },
      {
        category: 'Infrastructure',
        items: ['Docker', 'CI/CD', 'Object Storage'],
      },
    ],
    useCases: [
      {
        scenario: 'Operations & Approval Hub',
        problem:
          'Managers approve purchase orders and project changes over scattered email threads with zero status visibility.',
        solution:
          'A custom workflow queue tracks every request stage, enforces role permissions, and logs each approval step.',
      },
      {
        scenario: 'Multi-Warehouse Inventory Sync',
        problem:
          'Stock levels live in separate spreadsheets that drift out of date as orders arrive.',
        solution:
          'A centralized inventory platform synchronizes stock adjustments, purchase orders, and fulfillment status in real time.',
      },
      {
        scenario: 'Legacy Desktop Replacement',
        problem:
          'An aging single-office tool cannot be accessed securely by remote staff or integrated with modern APIs.',
        solution:
          'ARRRY rebuilds core modules as a secure, browser-based platform with phased data migration.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Workflow Audit',
        description: 'Map existing operational steps, edge cases, spreadsheets, and user roles.',
      },
      {
        step: '02',
        title: 'Data & Domain Modeling',
        description: 'Design entities, permissions, audit trails, and integration boundaries.',
      },
      {
        step: '03',
        title: 'Interface Prototyping',
        description: 'Validate dashboard layouts, filters, and operational forms with key users.',
      },
      {
        step: '04',
        title: 'Modular Engineering',
        description: 'Build backend logic, database migrations, and clean frontend views iteratively.',
      },
      {
        step: '05',
        title: 'Verification & UAT',
        description: 'Test permission boundaries, business calculations, and data imports.',
      },
      {
        step: '06',
        title: 'Rollout & Training',
        description: 'Deploy in controlled phases with documentation for smooth team adoption.',
      },
    ],
    faq: [
      {
        id: 'custom-vs-saas',
        question: 'When does custom software make more sense than buying an off-the-shelf SaaS?',
        answer:
          'Custom software is worth considering when core operational workflows require heavy manual workarounds in generic tools, or when you need full ownership of data structures and integrations.',
      },
      {
        id: 'custom-phased',
        question: 'Can we build custom software in phases instead of all at once?',
        answer:
          'Yes—and we recommend it. Starting with the highest-friction workflow lets your team validate real usage early before expanding into secondary modules.',
      },
      {
        id: 'custom-integrations',
        question: 'Can custom software connect to our existing accounting or CRM tools?',
        answer:
          'Yes. Where those tools expose APIs or webhooks, we build structured integration adapters so you do not have to replace everything at once.',
      },
      {
        id: 'custom-ownership',
        question: 'Who owns the codebase and data?',
        answer:
          'Custom software is built cleanly in standard version-controlled repositories tailored to your organization’s deployment environment and ownership requirements.',
      },
      {
        id: 'custom-start',
        question: 'How do we scope a custom software project?',
        answer:
          'Bring a summary of your current workflow, user roles, and pain points. We run a structured discovery pass to turn those into clear modules and priorities.',
      },
    ],
    ctaDescription:
      'Tell us which operational workflow is slowing your team down—we will help design software that fits it cleanly.',
  },

  'ui-ux-design': {
    heroEyebrow: 'PRODUCT DESIGN · INTERFACES & SYSTEMS',
    heroHeadline: 'Interfaces That Feel Clear From the First Click.',
    heroDescription:
      'Turn complex requirements into intuitive user flows, wireframes, interactive prototypes, and reusable design systems built for smooth engineering handoff.',
    heroVariant: 'light-editorial',
    subservicesLayout: 'grid',
    introduction: {
      summary:
        'Good design is not surface decoration—it is how users understand what a product does and complete tasks without friction. ARRRY pairs product thinking with systemized UI craft so every screen is clear, accessible, and practical to build.',
      problemsAddressed: [
        'Software products that feel cluttered, confusing, or inconsistent across screens.',
        'Engineering teams wasting time guessing spacing, states, or mobile layouts mid-sprint.',
        'High drop-off during onboarding, checkout, or complex multi-step forms.',
      ],
      whenToConsider: [
        'You are shaping a new product idea and want validated prototypes before full development.',
        'An existing web or mobile application feels dated or difficult for users to navigate.',
        'Your team needs a unified design system and component library across multiple products.',
      ],
      whatArrryDelivers:
        'ARRRY delivers structured user flows, low- and high-fidelity wireframes, interactive prototypes, WCAG-conscious color and typography tokens, and developer-ready component specifications.',
    },
    subservices: [
      {
        id: 'product-discovery',
        title: 'Product Discovery & User Flows',
        description:
          'Mapping user personas, task hierarchies, and edge-case journeys before visual screens are drawn.',
        deliverable: 'Information architecture & user flow diagrams',
      },
      {
        id: 'wireframing-prototyping',
        title: 'Wireframing & Interactive Prototyping',
        description:
          'Clickable prototypes that let stakeholders test navigation, layout balance, and key interactions early.',
        deliverable: 'Clickable prototype for stakeholder review',
      },
      {
        id: 'ui-design',
        title: 'Web & Mobile UI Design',
        description:
          'Editorial, product-focused visual interfaces tailored to brand identity and responsive breakpoints.',
        deliverable: 'Responsive desktop & mobile screen designs',
      },
      {
        id: 'design-systems',
        title: 'Design Systems & Token Libraries',
        description:
          'Centralized typography, spacing, surface tokens, and reusable component specs with hover/focus/error states.',
        deliverable: 'Documented token & component system',
      },
      {
        id: 'ux-audits',
        title: 'UX Audits & Usability Improvements',
        description:
          'Evaluating existing flows to reduce form friction, clarify hierarchy, and improve accessibility.',
        deliverable: 'Prioritized UX improvement report & redesigns',
      },
      {
        id: 'dev-handoff',
        title: 'Engineering-Ready Design Handoff',
        description:
          'Component specs accounting for empty, loading, error, and reduced-motion states so build matches design.',
        deliverable: 'Annotated component states & handoff specs',
      },
    ],
    capabilities: [
      'Information architecture and navigation structuring',
      'Responsive grid and breakpoint planning',
      'Interactive component state design (default, hover, focus, error, empty)',
      'Design token systems aligned with CSS custom properties',
      'WCAG 2.2 AA contrast and keyboard focus ergonomics',
      'Direct collaboration with frontend engineers',
    ],
    deliverables: [
      'User journey and sitemap documentation',
      'Interactive Figma prototypes across key flows',
      'Responsive UI screens (mobile, tablet, desktop)',
      'Component & design token specification',
      'Empty, loading, and error state definitions',
    ],
    technologies: [
      {
        category: 'Design & Prototyping',
        items: ['Figma', 'Interactive Prototyping', 'Design Tokens'],
      },
      {
        category: 'Implementation Alignment',
        items: ['Tailwind CSS', 'CSS Custom Properties', 'WCAG 2.2 AA'],
      },
    ],
    useCases: [
      {
        scenario: 'Pre-Build Startup Prototype',
        problem:
          'Founders need a tangible interactive product design to test with early users before committing to full engineering.',
        solution:
          'ARRRY creates user flows, wireframes, and a clickable prototype covering core screens and edge states.',
      },
      {
        scenario: 'SaaS Dashboard Simplification',
        problem:
          'Users struggle to find primary actions inside a dense dashboard packed with ungrouped tables and controls.',
        solution:
          'We restructure navigation hierarchy, surface key actions cleanly, and standardize card and table patterns.',
      },
      {
        scenario: 'Unified Design System',
        problem:
          'Multiple pages use conflicting button styles, spacing, and typography.',
        solution:
          'We establish centralized tokens and component rules that translate 1:1 into frontend code.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Discovery',
        description: 'Understand user goals, business constraints, and existing product friction.',
      },
      {
        step: '02',
        title: 'User Flows & IA',
        description: 'Structure pages, navigation paths, and primary task sequences.',
      },
      {
        step: '03',
        title: 'Wireframes',
        description: 'Validate layout proportions, hierarchy, and content priorities rapidly.',
      },
      {
        step: '04',
        title: 'Visual Design',
        description: 'Apply typography, brand palette, spacing rhythm, and refined surfaces.',
      },
      {
        step: '05',
        title: 'Interactive Prototyping',
        description: 'Connect screens and micro-states to test real navigation behavior.',
      },
      {
        step: '06',
        title: 'Developer Handoff',
        description: 'Deliver organized tokens, responsive rules, and accessibility annotations.',
      },
    ],
    faq: [
      {
        id: 'ux-standalone',
        question: 'Can we hire ARRRY for UI/UX design even if our own team builds the code?',
        answer:
          'Yes. We deliver developer-ready design systems, responsive screens, and interactive prototypes structured for smooth handoff to either ARRRY engineers or your internal team.',
      },
      {
        id: 'ux-existing-brand',
        question: 'Do you work within an existing brand identity?',
        answer:
          'Yes. If you have brand guidelines, we translate them into accessible digital tokens; if you are starting fresh, we establish a cohesive visual language.',
      },
      {
        id: 'ux-accessibility',
        question: 'How is accessibility built into your design process?',
        answer:
          'We design contrast ratios, readable font scales, visible focus states, semantic hierarchy, and 44px+ touch targets from the start rather than patching them later.',
      },
      {
        id: 'ux-mobile-first',
        question: 'Do designs cover both desktop and mobile viewports?',
        answer:
          'Yes. Key flows are designed intentionally for mobile and desktop viewports rather than merely shrinking desktop layouts.',
      },
      {
        id: 'ux-start',
        question: 'What helps you get started on a UI/UX engagement?',
        answer:
          'Your product goals, target audience, any existing screens or competitors you find clear, and the key actions users need to complete.',
      },
    ],
    ctaDescription:
      'Share your product concept or existing interface—we will help turn it into a clear, build-ready design system.',
  },

  'cloud-devops': {
    heroEyebrow: 'CLOUD & DEVOPS · RELIABILITY ENGINEERING',
    heroHeadline: 'Deploy, Automate, and Operate With Confidence.',
    heroDescription:
      'Build repeatable CI/CD pipelines, containerized environments, and clear observability practices so your software ships cleanly and runs reliably.',
    heroVariant: 'soft-architectural',
    subservicesLayout: 'numbered',
    introduction: {
      summary:
        'Great software still breaks in production when deployments are manual, environments drift apart, or failures go unnoticed. ARRRY structures cloud hosting, CI/CD pipelines, and operational tooling so releases stay predictable.',
      problemsAddressed: [
        'Manual server deployments that risk downtime or configuration mistakes.',
        'Bugs appearing in production because staging and local environments behave differently.',
        'Lack of structured logs, build checks, or rollback paths when releases fail.',
      ],
      whenToConsider: [
        'You are preparing a web, mobile backend, or AI application for production launch.',
        'Your engineering team wants automated lint, test, and deployment pipelines.',
        'You need containerization, environment separation, or hosting troubleshooting.',
      ],
      whatArrryDelivers:
        'ARRRY sets up clean deployment workflows, Dockerized runtimes, GitHub Actions CI pipelines, environment configuration management, security headers, and structured health/logging visibility.',
    },
    subservices: [
      {
        id: 'cloud-deployment',
        title: 'Cloud Deployment & Hosting Setup',
        description:
          'Configuring production and preview hosting across modern platforms suited to your application workload.',
        deliverable: 'Configured staging & production environments',
      },
      {
        id: 'cicd-pipelines',
        title: 'CI/CD Pipeline Automation',
        description:
          'Automated typecheck, lint, test, and build gates via GitHub Actions before code reaches production.',
        deliverable: 'Versioned CI/CD workflow configuration',
      },
      {
        id: 'dockerization',
        title: 'Docker & Containerization',
        description:
          'Reproducible container images and compose setups ensuring consistent runtime behavior across machines.',
        deliverable: 'Production Dockerfile & environment config',
      },
      {
        id: 'env-management',
        title: 'Environment & Secrets Hygiene',
        description:
          'Strict separation of public/server variables, runtime schema validation, and clean `.env.example` templates.',
        deliverable: 'Validated environment configuration',
      },
      {
        id: 'monitoring-logging',
        title: 'Observability & Structured Logging',
        description:
          'Safe, redacted application logging, health endpoints, and error boundary tracking without exposing secrets.',
        deliverable: 'Structured logger & health check setup',
      },
      {
        id: 'deployment-troubleshooting',
        title: 'Release & Performance Troubleshooting',
        description:
          'Diagnosing build failures, caching misconfigurations, DNS/SSL issues, and runtime bottlenecks.',
        deliverable: 'Root-cause fix & runbook documentation',
      },
    ],
    capabilities: [
      'Automated CI build, test, and static-analysis pipelines',
      'Docker containerization and multi-stage builds',
      'Environment isolation (development, preview, production)',
      'HTTP security header and edge caching configuration',
      'Safe structured logging and runtime validation',
      'Operational runbooks and rollback checklists',
    ],
    deliverables: [
      'GitHub Actions CI/CD workflow files',
      'Container definitions (`Dockerfile` / compose) where needed',
      'Environment variable validation & template documentation',
      'Production deployment & DNS/HTTPS checklist',
      'Operational runbook for releases and rollbacks',
    ],
    technologies: [
      {
        category: 'CI/CD & Containers',
        items: ['GitHub Actions', 'Docker', 'CI/CD Pipelines'],
      },
      {
        category: 'Platforms & Edge',
        items: ['Vercel', 'Cloudflare', 'Cloud Hosting'],
      },
      {
        category: 'Runtime & Security',
        items: ['Node.js', 'HTTPS / Security Headers', 'Zod Env Validation'],
      },
    ],
    useCases: [
      {
        scenario: 'Zero-Surprise Release Pipeline',
        problem:
          'Developers deploy straight from laptops with inconsistent Node versions and untested changes.',
        solution:
          'GitHub Actions enforces `typecheck`, `lint`, `test`, and `build` on every pull request before automated preview deployment.',
      },
      {
        scenario: 'Containerized Backend Deployment',
        problem:
          'A backend service behaves differently on developer laptops than on the production server.',
        solution:
          'Multi-stage Docker builds pin runtime dependencies and startup health checks consistently across environments.',
      },
      {
        scenario: 'Production Hardening Pre-Launch',
        problem:
          'A finished web app lacks security headers, environment validation, and clean error logging before launch.',
        solution:
          'ARRRY configures CSP/HSTS headers, Zod env checks, and redacted server logging ahead of go-live.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Infrastructure Review',
        description: 'Assess runtime requirements, traffic patterns, and hosting constraints.',
      },
      {
        step: '02',
        title: 'Environment Strategy',
        description: 'Separate local, staging/preview, and production configurations cleanly.',
      },
      {
        step: '03',
        title: 'Pipeline & Container Setup',
        description: 'Build automated CI checks, container files, and build caches.',
      },
      {
        step: '04',
        title: 'Security & Header Hardening',
        description: 'Apply transport security, edge protections, and secret boundaries.',
      },
      {
        step: '05',
        title: 'Dry-Run & Rollback Test',
        description: 'Verify preview deployments, health endpoints, and rollback procedures.',
      },
      {
        step: '06',
        title: 'Handover & Runbooks',
        description: 'Document deployment commands, env keys, and monitoring routines.',
      },
    ],
    faq: [
      {
        id: 'devops-platforms',
        question: 'Which hosting or cloud platforms do you work with?',
        answer:
          'We select hosting aligned with the application—such as Vercel and Cloudflare for Next.js web applications, or containerized cloud runtimes via Docker when custom backend services require them. We do not claim official cloud vendor partnerships.',
      },
      {
        id: 'devops-existing-repo',
        question: 'Can you add CI/CD and Docker to an existing codebase?',
        answer:
          'Yes. We regularly audit existing repositories to add automated GitHub Actions checks, container definitions, and safer environment handling.',
      },
      {
        id: 'devops-secrets',
        question: 'How do you handle API keys and sensitive configuration?',
        answer:
          'Secrets stay strictly server-side via environment variables, validated at startup with Zod, excluded from version control, and redacted from server logs.',
      },
      {
        id: 'devops-overkill',
        question: 'Do small products need complex cloud orchestration?',
        answer:
          'Usually not. We favor the simplest reliable deployment architecture for your current scale instead of introducing unnecessary infrastructure complexity.',
      },
      {
        id: 'devops-start',
        question: 'How do we start a Cloud & DevOps engagement?',
        answer:
          'Share your current application stack, repository workflow, and where it is hosted or planned to run.',
      },
    ],
    ctaDescription:
      'Need reliable deployments, CI/CD automation, or cleaner cloud configuration? Tell us about your current setup.',
  },

  'backend-api-engineering': {
    heroEyebrow: 'CORE SYSTEMS · LOGIC, DATA & INTEGRATIONS',
    heroHeadline: 'Reliable APIs and Data Systems Under the Hood.',
    heroDescription:
      'Architect server-side business logic, REST and GraphQL APIs, relational databases, authentication systems, and third-party integrations built for clarity and resilience.',
    heroVariant: 'soft-architectural',
    subservicesLayout: 'numbered',
    introduction: {
      summary:
        'Frontend polish depends on a trustworthy backend. ARRRY engineers clean, strongly typed API layers and relational data schemas that enforce business rules, validate every request, and integrate cleanly with external services.',
      problemsAddressed: [
        'Undocumented or brittle API endpoints that break mobile and web clients on edge cases.',
        'Slow database queries or poorly structured schemas that complicate simple feature additions.',
        'Manual synchronization between payment gateways, webhooks, email providers, and internal records.',
      ],
      whenToConsider: [
        'You need a shared backend powering web, mobile, and partner integrations.',
        'Your product handles authentication, permissions, transactions, or webhook events.',
        'You want clean API contracts and database architecture before scaling features.',
      ],
      whatArrryDelivers:
        'ARRRY builds maintainable Node.js/TypeScript or Python backend services with schema-validated endpoints, PostgreSQL or document data modeling, authentication and role authorization, webhook handlers, and clear API documentation.',
    },
    subservices: [
      {
        id: 'rest-graphql-apis',
        title: 'REST & GraphQL API Development',
        description:
          'Consistent, versioned API endpoints with strict input/output validation and predictable error envelopes.',
        deliverable: 'Typed API service & endpoint contracts',
      },
      {
        id: 'database-architecture',
        title: 'Database Modeling & Optimization',
        description:
          'Relational PostgreSQL schemas, indexing, migrations, and caching layers designed around real query patterns.',
        deliverable: 'Normalized schema & migration scripts',
      },
      {
        id: 'auth-permissions',
        title: 'Authentication & Role Authorization',
        description:
          'Secure session/token flows, passwordless or OAuth integrations, and server-enforced permission checks.',
        deliverable: 'Server-side auth & RBAC middleware',
      },
      {
        id: 'third-party-integrations',
        title: 'Third-Party API & Payment Integrations',
        description:
          'Reliable adapters for payment gateways, transactional email, CRM systems, and external SaaS APIs.',
        deliverable: 'Resilient integration adapters with retries',
      },
      {
        id: 'webhooks-events',
        title: 'Webhooks & Event Processing',
        description:
          'Signature-verified webhook receivers, idempotent event processing, and background job coordination.',
        deliverable: 'Idempotent webhook handler pipeline',
      },
      {
        id: 'api-documentation',
        title: 'API Contracts & Documentation',
        description:
          'Clear request/response schemas, error codes, and developer documentation for frontend or partner teams.',
        deliverable: 'Structured API reference & examples',
      },
    ],
    capabilities: [
      'Server-side domain logic and transactional workflows',
      'Schema validation (Zod) at every API boundary',
      'PostgreSQL schema design, constraints, and query tuning',
      'Authentication, session security, and RBAC enforcement',
      'Idempotent webhook handling and third-party API adapters',
      'Safe error serialization without leaking internal traces',
    ],
    deliverables: [
      'Backend service codebase with modular domain layers',
      'Database schema, migrations, and seed structure',
      'Validated REST or GraphQL endpoint suite',
      'Webhook & third-party integration modules',
      'Unit and integration test suite for core logic',
    ],
    technologies: [
      {
        category: 'Runtimes & APIs',
        items: ['Node.js', 'TypeScript', 'Python', 'REST APIs', 'GraphQL'],
      },
      {
        category: 'Data & Caching',
        items: ['PostgreSQL', 'Redis', 'Supabase'],
      },
      {
        category: 'Reliability & Contracts',
        items: ['Zod Validation', 'Webhooks', 'Structured Logging'],
      },
    ],
    useCases: [
      {
        scenario: 'Unified Web + Mobile Backend',
        problem:
          'A web portal and mobile app duplicate business rules separately, causing inconsistent calculations.',
        solution:
          'One typed backend API serves both clients with shared validation, permissions, and database transactions.',
      },
      {
        scenario: 'Webhook & Billing Synchronization',
        problem:
          'Missed or duplicated webhook events leave subscription statuses out of sync with payment providers.',
        solution:
          'Signature-verified, idempotent webhook handlers record events safely and update account state deterministically.',
      },
      {
        scenario: 'Multi-Tenant SaaS Data Layer',
        problem:
          'Customer organizations need strict data isolation and role-based actions within one shared platform.',
        solution:
          'Tenant-scoped queries and server-side authorization checks protect every endpoint and record.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Domain & Contract Discovery',
        description: 'Identify entities, client consumers, external APIs, and security rules.',
      },
      {
        step: '02',
        title: 'Data & Schema Design',
        description: 'Model tables, relationships, indexes, and state transitions.',
      },
      {
        step: '03',
        title: 'API Architecture',
        description: 'Define endpoint conventions, validation schemas, auth guards, and error formats.',
      },
      {
        step: '04',
        title: 'Service Implementation',
        description: 'Build business logic, database queries, and third-party adapters.',
      },
      {
        step: '05',
        title: 'Contract & Edge Testing',
        description: 'Verify invalid payloads, permission denials, retries, and concurrency edges.',
      },
      {
        step: '06',
        title: 'Deployment & Docs',
        description: 'Deliver production readiness checks, environment schemas, and API reference.',
      },
    ],
    faq: [
      {
        id: 'api-tech-choice',
        question: 'How do you choose between Node.js/TypeScript and Python for a backend?',
        answer:
          'We match the runtime to the workload: TypeScript/Node.js fits unified full-stack Next.js and API teams well, while Python excels when data processing or ML libraries are central.',
      },
      {
        id: 'api-rest-graphql',
        question: 'Do you build REST APIs or GraphQL?',
        answer:
          'Both. REST is our default for clear caching, webhooks, and straightforward integrations; GraphQL works well when complex frontend views need flexible data aggregation.',
      },
      {
        id: 'api-security',
        question: 'How do you handle input validation and error safety?',
        answer:
          'Every incoming payload is validated server-side with typed schemas (such as Zod), authorization is checked on every protected route, and errors return safe messages without stack traces.',
      },
      {
        id: 'api-existing-db',
        question: 'Can you build new APIs on top of an existing database?',
        answer:
          'Yes. We inspect existing schemas and constraints first so new endpoints or services integrate cleanly without breaking current consumers.',
      },
      {
        id: 'api-start',
        question: 'What details help scope a Backend & API project?',
        answer:
          'Share what clients will consume the API (web, mobile, partners), key third-party integrations, and your core data entities.',
      },
    ],
    ctaDescription:
      'Need a dependable API layer, database design, or complex third-party integration? Let’s review your system requirements.',
  },

  automation: {
    heroEyebrow: 'WORKFLOW AUTOMATION · CONNECTED OPERATIONS',
    heroHeadline: 'Eliminate Repetitive Work Across Connected Systems.',
    heroDescription:
      'Design event-driven workflows, API bridges, notification pipelines, and AI-assisted operational automation—with clear error handling and human oversight.',
    heroVariant: 'light-editorial',
    subservicesLayout: 'grid',
    introduction: {
      summary:
        'Manual copy-pasting between forms, emails, CRMs, and spreadsheets wastes hours and introduces human error. ARRRY builds reliable, code-backed and API-connected automations that keep systems synchronized while keeping humans in control of exceptions.',
      problemsAddressed: [
        'Staff manually copying leads, orders, or status updates from one tool into another.',
        'Delayed customer or team notifications when key operational events occur.',
        'Legacy workflows held together by fragile scripts without logging or retry safety.',
      ],
      whenToConsider: [
        'A repetitive multi-step administrative process follows predictable rules.',
        'Multiple business apps need to stay in sync when records change.',
        'You want to pair deterministic triggers with AI-assisted classification or drafting—without removing human sign-off.',
      ],
      whatArrryDelivers:
        'ARRRY engineers structured workflow pipelines: trigger listeners, validation rules, API transformations, notification routing, error queues, and lightweight monitoring views so automated tasks stay observable.',
    },
    subservices: [
      {
        id: 'process-automation',
        title: 'Business Process Automation',
        description:
          'Replacing manual handoffs across intake, approvals, onboarding, and fulfillment with event-driven logic.',
        deliverable: 'Automated multi-step workflow service',
      },
      {
        id: 'api-bridges',
        title: 'API-Based System Integrations',
        description:
          'Connecting CRMs, billing tools, internal databases, and web portals via clean webhook and REST bridges.',
        deliverable: 'Bi-directional or event-driven sync adapter',
      },
      {
        id: 'notification-routing',
        title: 'Notification & Alert Routing',
        description:
          'Sending timely email or messaging alerts when thresholds, approvals, or customer actions occur.',
        deliverable: 'Templated notification dispatch pipeline',
      },
      {
        id: 'data-sync',
        title: 'Data Processing & Synchronization',
        description:
          'Scheduled or event-triggered validation, transformation, and syncing of operational records.',
        deliverable: 'Validated ETL / sync job pipeline',
      },
      {
        id: 'ai-assisted-workflows',
        title: 'AI-Assisted Workflow Steps',
        description:
          'Classifying, summarizing, or routing unstructured requests with mandatory review checkpoints where needed.',
        deliverable: 'Guarded AI classification + review step',
      },
      {
        id: 'legacy-bridges',
        title: 'Legacy Process Modernization',
        description:
          'Wrapping manual file exports or aging operational routines in observable, reliable automation layers.',
        deliverable: 'Modernized automation wrapper & logs',
      },
    ],
    capabilities: [
      'Operational process mapping and bottleneck analysis',
      'Event and webhook trigger orchestration',
      'Schema validation and conditional branching',
      'Idempotent execution and retry/dead-letter handling',
      'Audit logging and exception notification',
      'Human-in-the-loop approval checkpoints',
    ],
    deliverables: [
      'Mapped workflow specification (triggers, rules, exceptions)',
      'Automated integration and orchestration services',
      'Validation, retry, and failure-alert handling',
      'Audit log / run-status visibility',
      'Maintenance and troubleshooting documentation',
    ],
    technologies: [
      {
        category: 'Orchestration & APIs',
        items: ['Node.js', 'Python', 'Webhooks', 'REST APIs'],
      },
      {
        category: 'Validation & Persistence',
        items: ['Zod', 'PostgreSQL', 'Redis'],
      },
      {
        category: 'Intelligent Steps',
        items: ['LLM APIs', 'Structured Outputs'],
      },
    ],
    useCases: [
      {
        scenario: 'Inquiry Intake & Routing',
        problem:
          'Website inquiries sit in a shared inbox until someone manually categorizes and logs them in internal trackers.',
        solution:
          'Incoming submissions are validated, enriched with service tags, logged cleanly, and routed to the right owner.',
      },
      {
        scenario: 'Order & Notification Sync',
        problem:
          'Operations staff manually email customers and update internal sheets whenever an order status changes.',
        solution:
          'Status transitions trigger validated webhook actions that update records and dispatch accurate notifications automatically.',
      },
      {
        scenario: 'Document Intake Preparation',
        problem:
          'Team members spend hours re-keying recurring supplier PDFs into internal systems.',
        solution:
          'An automated parser extracts structured fields and queues them for one-click staff confirmation.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Process Mapping',
        description: 'Trace every manual step, trigger source, system involved, and failure mode.',
      },
      {
        step: '02',
        title: 'Rule & Guardrail Design',
        description: 'Define conditions, validation rules, and where human approval stays required.',
      },
      {
        step: '03',
        title: 'Connector Engineering',
        description: 'Build authenticated API adapters, webhooks, and transformation logic.',
      },
      {
        step: '04',
        title: 'Resilience & Retries',
        description: 'Add idempotency keys, error alerts, and clean fallback handling.',
      },
      {
        step: '05',
        title: 'Controlled Dry Run',
        description: 'Test workflows with sample payloads before switching live triggers on.',
      },
      {
        step: '06',
        title: 'Monitoring & Refinement',
        description: 'Observe execution logs and tune rules as operational needs evolve.',
      },
    ],
    faq: [
      {
        id: 'auto-no-human',
        question: 'Should every business process be 100% autonomous?',
        answer:
          'No. High-risk financial, customer-facing, or ambiguous decisions benefit from human-in-the-loop approval steps. We automate the repetitive preparation and routing while preserving oversight where it counts.',
      },
      {
        id: 'auto-tools',
        question: 'Do you build custom-coded automations or connect existing tools?',
        answer:
          'We engineer reliable API and webhook-based automations in TypeScript or Python so logic is version-controlled, testable, and not trapped in fragile workarounds.',
      },
      {
        id: 'auto-failures',
        question: 'What happens if a third-party API goes down mid-workflow?',
        answer:
          'We design automations with idempotency, bounded retries, and clear error logging/alerts so partial failures do not silently lose records or create duplicates.',
      },
      {
        id: 'auto-ai',
        question: 'Can automation include AI classification or drafting?',
        answer:
          'Yes. AI steps can classify requests or summarize inputs inside a larger deterministic workflow, validated against strict schemas.',
      },
      {
        id: 'auto-start',
        question: 'How do we identify the best process to automate first?',
        answer:
          'Look for high-frequency tasks involving two or more digital tools and clear rules. Share those steps with us and we will map the quickest, safest automation path.',
      },
    ],
    ctaDescription:
      'Show us the manual workflows slowing down your team—we will map a reliable, observable automation plan.',
  },

  'cybersecurity-qa': {
    heroEyebrow: 'QUALITY & SECURITY ENGINEERING · VALIDATION',
    heroHeadline: 'Software Tested and Hardened Before Users Rely on It.',
    heroDescription:
      'Improve application reliability, interface accessibility, and secure engineering hygiene through systematic QA testing, API validation, and security-focused code reviews.',
    heroVariant: 'soft-architectural',
    subservicesLayout: 'numbered',
    introduction: {
      summary:
        'Shipping fast only helps if your product behaves reliably under real inputs, edge cases, and multi-device use. ARRRY integrates quality assurance and secure engineering practices across testing, validation, and release verification.',
      problemsAddressed: [
        'Regressions breaking critical user flows after routine feature updates.',
        'APIs and forms accepting malformed inputs or leaking internal error details.',
        'Layout breaks, keyboard navigation gaps, and contrast issues discovered too late.',
      ],
      whenToConsider: [
        'You are preparing a web, mobile, or custom software product for public release.',
        'Frequent updates are introducing subtle bugs or broken API responses.',
        'You want structured automated tests, accessibility verification, and security-focused engineering reviews.',
      ],
      whatArrryDelivers:
        'ARRRY delivers practical QA engineering and secure-coding verification: structured test plans, Vitest unit/integration suites, API boundary validation checks, cross-viewport & WCAG accessibility checks, and dependency/header reviews. Note: We focus on engineering QA and secure development reviews rather than certified compliance audits or formal penetration testing.',
    },
    subservices: [
      {
        id: 'functional-regression',
        title: 'Functional & Regression Testing',
        description:
          'Systematic verification of core user journeys, edge cases, and state transitions across releases.',
        deliverable: 'Test plan & repeatable regression suite',
      },
      {
        id: 'api-validation-testing',
        title: 'API & Input Validation Testing',
        description:
          'Verifying status codes, schema rejection, auth boundaries, and safe error envelopes under bad inputs.',
        deliverable: 'Automated API & schema test cases',
      },
      {
        id: 'ui-cross-browser',
        title: 'Cross-Viewport & Browser QA',
        description:
          'Inspecting responsive layouts from 320px to 1920px, console/hydration cleanliness, and interactive states.',
        deliverable: 'Multi-viewport verification report',
      },
      {
        id: 'accessibility-qa',
        title: 'Accessibility Testing (WCAG 2.2 AA)',
        description:
          'Auditing keyboard navigation, focus rings, semantic landmarks, ARIA states, contrast, and reduced motion.',
        deliverable: 'Accessibility audit & remediation fixes',
      },
      {
        id: 'secure-code-review',
        title: 'Secure Engineering & Config Review',
        description:
          'Reviewing auth guards, secret handling, HTTP security headers, CSP rules, and dependency hygiene.',
        deliverable: 'Security hygiene checklist & code fixes',
      },
      {
        id: 'release-gates',
        title: 'CI Quality Gates & Type Safety',
        description:
          'Integrating TypeScript strict checks, ESLint rules, and unit tests directly into pull-request workflows.',
        deliverable: 'Automated CI verification checks',
      },
    ],
    capabilities: [
      'Test strategy and risk-prioritized test case design',
      'Unit and integration test authoring in TypeScript (Vitest)',
      'Server-side validation and authorization boundary checks',
      'Browser-based layout, console, and hydration verification',
      'WCAG 2.2 AA keyboard, screen-reader, and contrast checks',
      'HTTP security headers and secret-exposure reviews',
    ],
    deliverables: [
      'Structured QA test suite (`vitest` / verification scripts)',
      'Cross-viewport & interactive verification findings',
      'Accessibility & semantic markup audit fixes',
      'Security-focused code & configuration review notes',
      'CI quality gate configuration',
    ],
    technologies: [
      {
        category: 'Testing & Static Analysis',
        items: ['Vitest', 'TypeScript Strict', 'ESLint', 'Headless Browser Checks'],
      },
      {
        category: 'Validation & Hardening',
        items: ['Zod Schemas', 'CSP & Security Headers', 'WCAG 2.2 AA'],
      },
    ],
    useCases: [
      {
        scenario: 'Pre-Launch Release Verification',
        problem:
          'A new web application is ready for users, but forms, mobile breakpoints, and error states have not been systematically tested.',
        solution:
          'ARRRY runs structured functional, responsive, API boundary, and accessibility checks and resolves defects before launch.',
      },
      {
        scenario: 'Regression Protection for Growing Teams',
        problem:
          'Adding new features repeatedly breaks existing routes or navigation states.',
        solution:
          'We add targeted unit and route tests inside CI so regressions fail fast before merging.',
      },
      {
        scenario: 'Application Security Hygiene Check',
        problem:
          'An application lacks consistent server-side input validation, security headers, or environment boundaries.',
        solution:
          'We review endpoints, enforce Zod schema validation, harden HTTP headers, and fix exposed client/server boundaries.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Scope & Risk Mapping',
        description: 'Identify critical user paths, auth boundaries, and high-risk inputs.',
      },
      {
        step: '02',
        title: 'Code & Config Review',
        description: 'Inspect validation, headers, secret boundaries, and dependency health.',
      },
      {
        step: '03',
        title: 'Automated Test Suite',
        description: 'Write unit, contract, and route behavior tests for core logic.',
      },
      {
        step: '04',
        title: 'Browser & Device QA',
        description: 'Verify responsive layouts, interactive controls, and console/network health.',
      },
      {
        step: '05',
        title: 'Accessibility Audit',
        description: 'Check keyboard flow, focus indicators, ARIA attributes, and reduced motion.',
      },
      {
        step: '06',
        title: 'Remediation & Sign-Off',
        description: 'Fix verified defects and lock checks into automated CI pipelines.',
      },
    ],
    faq: [
      {
        id: 'qa-pentest-scope',
        question: 'Does ARRRY offer certified penetration testing or formal compliance audits?',
        answer:
          'No—we focus strictly on practical QA engineering, automated testing, accessibility verification, and secure-coding/configuration reviews. If a project requires formal third-party compliance certification or external penetration testing, we help prepare your codebase for that specialist review.',
      },
      {
        id: 'qa-existing-product',
        question: 'Can you audit and test an application built by another team?',
        answer:
          'Yes. We can inspect an existing codebase, document functional or security-hygiene gaps, add automated regression tests, and help remediate issues.',
      },
      {
        id: 'qa-what-tested',
        question: 'What types of issues do your QA checks catch most often?',
        answer:
          'Typical findings include unhandled API error states, missing server-side input validation, mobile overflow on narrow screens, broken keyboard focus order, and regressions in shared components.',
      },
      {
        id: 'qa-accessibility',
        question: 'Why is accessibility included under Quality Assurance?',
        answer:
          'Keyboard usability, semantic HTML, contrast, and reduced-motion behavior are core software quality standards—not optional extras.',
      },
      {
        id: 'qa-start',
        question: 'How do we begin a QA or code-review engagement?',
        answer:
          'Share your repository or staging URL, key user workflows, and upcoming release milestones so we can scope a focused validation plan.',
      },
    ],
    ctaDescription:
      'Preparing a release or tightening product reliability? Tell us about your codebase and quality priorities.',
  },

  'maintenance-support': {
    heroEyebrow: 'LIFECYCLE CARE · RELIABILITY & EVOLUTION',
    heroHeadline: 'Keep Your Software Reliable, Updated, and Moving Forward.',
    heroDescription:
      'Ongoing bug resolution, dependency upgrades, performance tuning, and incremental feature work so your live website or application never stagnates.',
    heroVariant: 'light-editorial',
    subservicesLayout: 'grid',
    introduction: {
      summary:
        'Launch is the beginning of a product’s real life, not the finish line. Frameworks evolve, dependencies age, user needs shift, and edge cases appear in production. ARRRY helps keep your software healthy, clean, and ready for what comes next.',
      problemsAddressed: [
        'Live websites or apps accumulating outdated packages, warnings, and subtle UI bugs.',
        'Original developers moving on, leaving teams without reliable technical support.',
        'Small feature improvements piling up with no structured engineering cadence to ship them.',
      ],
      whenToConsider: [
        'Your product is already live and needs steady upkeep, dependency updates, and bug fixes.',
        'You want a trusted engineering partner to handle incremental enhancements safely.',
        'An existing codebase needs stabilization before major new features are added.',
      ],
      whatArrryDelivers:
        'ARRRY provides structured software maintenance: root-cause issue investigation, controlled dependency and framework upgrades, regression testing, performance reviews, and iterative feature enhancements—scoped transparently without overpromising unapproved 24/7 SLAs.',
    },
    subservices: [
      {
        id: 'bug-troubleshooting',
        title: 'Bug Fixing & Root-Cause Troubleshooting',
        description:
          'Investigating production issues, UI glitches, and API edge cases with clean, tested fixes.',
        deliverable: 'Verified fix & regression test coverage',
      },
      {
        id: 'dependency-upgrades',
        title: 'Dependency & Framework Upgrades',
        description:
          'Keeping Next.js, React, Node.js, mobile SDKs, and supporting packages current and cleanly built.',
        deliverable: 'Tested upgrade pull request & changelog',
      },
      {
        id: 'security-maintenance',
        title: 'Security Patch & Hygiene Updates',
        description:
          'Addressing known package advisories, tightening headers, and keeping environment boundaries clean.',
        deliverable: 'Patched dependencies & verification run',
      },
      {
        id: 'performance-reviews',
        title: 'Performance & Stability Improvements',
        description:
          'Profiling slow queries, trimming bundle bloat, and eliminating layout shifts or hydration warnings.',
        deliverable: 'Targeted optimization PR & benchmarks',
      },
      {
        id: 'feature-enhancements',
        title: 'Incremental Feature Enhancements',
        description:
          'Shipping new views, workflow tweaks, integrations, and UX refinements on top of your existing product.',
        deliverable: 'Scoped feature releases with documentation',
      },
      {
        id: 'db-release-support',
        title: 'Database & Release Support',
        description:
          'Assisting with safe schema migrations, backup verification checklists, and production release rollouts.',
        deliverable: 'Tested migration & release support',
      },
    ],
    capabilities: [
      'Structured bug reproduction and root-cause analysis',
      'Incremental package and framework version upgrades',
      'Regression testing before every maintenance release',
      'Performance profiling and bundle/query tuning',
      'Technical documentation and codebase cleanup',
      'Coordinated feature evolution on live products',
    ],
    deliverables: [
      'Clean, reviewable pull requests with test verification',
      'Updated dependency and build health status',
      'Performance and stability improvement notes',
      'Updated technical documentation and changelog entries',
    ],
    technologies: [
      {
        category: 'Web & App Stacks',
        items: ['Next.js', 'React', 'TypeScript', 'Node.js', 'React Native'],
      },
      {
        category: 'Verification & Ops',
        items: ['Vitest', 'ESLint', 'GitHub Actions', 'PostgreSQL'],
      },
    ],
    useCases: [
      {
        scenario: 'Post-Launch Product Evolution',
        problem:
          'After launching an MVP, user feedback highlights small UX improvements and new workflow requests every month.',
        solution:
          'ARRRY maintains the codebase, ships prioritized enhancements in clean releases, and keeps tests passing.',
      },
      {
        scenario: 'Aging Dependency Stabilization',
        problem:
          'A live web application has fallen several framework versions behind, making builds fragile and upgrades risky.',
        solution:
          'We upgrade packages step by step, resolve breaking changes, and verify every key route before deploying.',
      },
      {
        scenario: 'Inherited Codebase Rescue',
        problem:
          'A business inherited a working site or internal app with sparse documentation and recurring minor bugs.',
        solution:
          'ARRRY audits the repository, fixes immediate issues, documents key architecture, and establishes clean release checks.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Codebase Baseline',
        description: 'Audit current repository health, build pipeline, dependencies, and open issues.',
      },
      {
        step: '02',
        title: 'Priority Triage',
        description: 'Separate urgent stability fixes from upgrades and planned feature work.',
      },
      {
        step: '03',
        title: 'Controlled Fixes & Updates',
        description: 'Implement changes cleanly in isolated branches without disrupting live users.',
      },
      {
        step: '04',
        title: 'Regression Verification',
        description: 'Run typecheck, lint, tests, and browser checks before release.',
      },
      {
        step: '05',
        title: 'Safe Rollout',
        description: 'Deploy updates carefully with clear release notes and rollback readiness.',
      },
      {
        step: '06',
        title: 'Ongoing Cadence',
        description: 'Continue periodic maintenance, monitoring reviews, and iterative improvements.',
      },
    ],
    faq: [
      {
        id: 'maint-built-elsewhere',
        question: 'Will ARRRY maintain software that another agency or developer built?',
        answer:
          'Yes, provided the codebase uses supported technologies we work in and has repository access. We start with a baseline audit before recommending a maintenance plan.',
      },
      {
        id: 'maint-sla',
        question: 'Do you offer guaranteed 24/7 emergency response or fixed SLAs?',
        answer:
          'We do not advertise generic 24/7 guarantees on our website. Support expectations, communication channels, and response windows are scoped honestly during project onboarding based on your product’s needs.',
      },
      {
        id: 'maint-features',
        question: 'Can maintenance include building new features as well as fixing bugs?',
        answer:
          'Yes. Many teams combine routine dependency/security upkeep with steady incremental feature enhancements.',
      },
      {
        id: 'maint-safety',
        question: 'How do you avoid breaking live production features during updates?',
        answer:
          'Every update goes through type checks, linting, automated tests where present, staging/preview verification, and small focused releases.',
      },
      {
        id: 'maint-start',
        question: 'What do you need to assess an existing product for maintenance?',
        answer:
          'Share your tech stack, current pain points or backlog items, and whether you have repository and staging access ready.',
      },
    ],
    ctaDescription:
      'Have a live website or application that needs dependable upkeep and steady improvements? Let’s review your stack.',
  },
};

export function getServicePageData(slug: ServiceSlug): ServicePageData {
  const base = getServiceBySlug(slug);
  if (!base) {
    throw new Error(`Unknown service slug: ${slug}`);
  }
  return {
    ...base,
    ...serviceDetailsBySlug[slug],
  };
}

export function getAllServicePages(): readonly ServicePageData[] {
  return serviceCategories.map((category) => getServicePageData(category.slug));
}

export function getServiceMetadata(slug: string): Metadata {
  if (!isServiceSlug(slug)) return {};
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return createPageMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: service.route,
  });
}

export function getServiceStructuredData(slug: ServiceSlug) {
  const service = getServiceBySlug(slug);
  if (!service) {
    throw new Error(`Unknown service slug: ${slug}`);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.seoDescription,
    url: new URL(service.route, siteConfig.url).toString(),
    provider: {
      '@type': 'Organization',
      '@id': organizationId(),
      name: siteConfig.name,
      url: siteConfig.url,
      sameAs: [...siteConfig.sameAs],
    },
  };
}

export interface ServicesOverviewDecisionItem {
  need: string;
  description: string;
  slug: ServiceSlug;
}

export const servicesOverviewContent = {
  hero: {
    eyebrow: 'WHAT WE BUILD',
    headline: 'Technology Services That Move Ideas Forward.',
    description:
      'From intelligent applications to scalable software systems, ARRRY brings design, engineering and technology together to build solutions around your business goals.',
    primaryCtaLabel: 'Start Your Project',
    primaryCtaHref: '/contact',
    secondaryCtaLabel: 'Explore Our Capabilities',
    secondaryCtaHref: '#service-categories',
  },
  clusters: [
    {
      id: 'product-experience' as const,
      label: 'Product & User Experience',
      description: 'Customer-facing interfaces engineered for clarity, speed, and everyday usability.',
    },
    {
      id: 'systems-intelligence' as const,
      label: 'Systems, APIs & Automation',
      description: 'The business logic, integrations, and operational software connecting how you work.',
    },
    {
      id: 'infrastructure-care' as const,
      label: 'Cloud, Quality & Lifecycle Care',
      description: 'Deployment pipelines, systematic verification, and long-term technical stewardship.',
    },
  ],
  lifecycle: [
    { step: '01', label: 'Idea', detail: 'Clarify goals & constraints' },
    { step: '02', label: 'Planning', detail: 'Scope & system architecture' },
    { step: '03', label: 'Design', detail: 'Flows, UI & prototypes' },
    { step: '04', label: 'Development', detail: 'Web, mobile, AI & APIs' },
    { step: '05', label: 'Testing', detail: 'QA, accessibility & checks' },
    { step: '06', label: 'Deployment', detail: 'CI/CD & production launch' },
    { step: '07', label: 'Maintenance', detail: 'Upgrades & steady care' },
  ] as const,
  decisionGuide: [
    {
      need: 'Need an AI-powered capability or RAG assistant?',
      description: 'Integrate LLMs, document Q&A, and guarded workflows into real business processes.',
      slug: 'ai-machine-learning',
    },
    {
      need: 'Need a website, SaaS product, or customer portal?',
      description: 'Build fast, responsive, SEO-ready web applications with modern architecture.',
      slug: 'web-development',
    },
    {
      need: 'Need an Android or iOS mobile application?',
      description: 'Deliver cross-platform mobile products connected cleanly to your backend APIs.',
      slug: 'mobile-app-development',
    },
    {
      need: 'Need software tailored to your internal operations?',
      description: 'Replace fragmented spreadsheets with custom management systems and dashboards.',
      slug: 'custom-software',
    },
    {
      need: 'Need a clearer, more intuitive product experience?',
      description: 'Shape user flows, wireframes, interactive prototypes, and scalable design systems.',
      slug: 'ui-ux-design',
    },
    {
      need: 'Need reliable cloud deployment and CI/CD pipelines?',
      description: 'Automate testing and releases across containerized or cloud hosting environments.',
      slug: 'cloud-devops',
    },
    {
      need: 'Need APIs, database design, or payment/webhook sync?',
      description: 'Engineer resilient server-side logic, authentication, and third-party integrations.',
      slug: 'backend-api-engineering',
    },
    {
      need: 'Need to eliminate repetitive manual handoffs?',
      description: 'Connect forms, notifications, and tools with observable event-driven workflows.',
      slug: 'automation',
    },
    {
      need: 'Need pre-release QA, accessibility, or code checks?',
      description: 'Catch regressions, layout issues, and validation gaps before users encounter them.',
      slug: 'cybersecurity-qa',
    },
    {
      need: 'Need ongoing maintenance for an existing product?',
      description: 'Keep live websites and apps updated, stable, and continuously improving.',
      slug: 'maintenance-support',
    },
  ] satisfies readonly ServicesOverviewDecisionItem[],
  processPreview: {
    eyebrow: 'HOW WE DELIVER',
    title: 'Structured engineering from discovery to support',
    description:
      'Every service follows a transparent delivery rhythm—aligning business priorities, architecture, design, testing, and deployment without guesswork.',
    ctaLabel: 'Explore Our Process',
    ctaHref: '/process',
  },
} as const;
