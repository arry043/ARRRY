import {
  validateBlogRegistry,
  type BlogArticle,
} from '@/lib/content/blog-schema';

/**
 * Canonical repository-based blog article registry.
 *
 * Editorial & integrity rules:
 * - Every record is validated against `blogArticleSchema` at module load.
 * - Drafts (`status: 'draft'`), archived articles (`status: 'archived'`), and
 *   future-scheduled articles (`status: 'scheduled'` with `publishedAt > now`)
 *   are filtered out at the retrieval layer in `src/lib/content/blog-queries.ts`.
 * - Never publish fabricated client stories, unverified metrics, or filler.
 */
export const blogArticles: readonly BlogArticle[] = validateBlogRegistry([
  {
    id: 'art-modern-web-architecture',
    slug: 'modern-web-application-architecture',
    title: 'Understanding Modern Web Application Architecture',
    excerpt:
      'How server-first rendering, strict validation boundaries, and isolated client islands keep web applications fast, maintainable, and secure as they grow.',
    category: 'web-development',
    tags: ['architecture', 'nextjs', 'typescript', 'performance'],
    coverImage: {
      src: '/assets/images/blog/modern-web-application-architecture.jpg',
      alt: 'Isometric illustration of modern web application architecture with modular UI cards, server gateway, and database layers.',
      width: 1344,
      height: 756,
    },
    author: {
      name: 'ARRRY Engineering',
      role: 'Product & Systems Engineering',
    },
    status: 'published',
    publishedAt: '2026-12-10T09:00:00Z',
    readingTimeMinutes: 6,
    featured: true,
    seo: {
      title: 'Understanding Modern Web Application Architecture',
      description:
        'A practical guide to server-first rendering, client islands, type-safe validation boundaries, and maintainable web architecture.',
    },
    content: [
      {
        type: 'paragraph',
        text: 'Most web applications do not slow down because of a single bad library choice. They slow down when rendering responsibilities, data fetching, and client state become tangled across dozens of components without clear boundaries.',
      },
      {
        type: 'heading',
        level: 2,
        id: 'server-first-default',
        text: '1. Start With a Server-First Rendering Boundary',
      },
      {
        type: 'paragraph',
        text: 'In modern frameworks such as Next.js App Router—which powers our [web development](/services/web-development) work—rendering static and data-backed markup on the server by default keeps JavaScript bundles small and improves Largest Contentful Paint (LCP). Interactive widgets—such as filters, forms, or live visualizations—should be isolated into small client islands rather than marking entire pages as client-rendered.',
      },
      {
        type: 'blockquote',
        quote:
          'Push interactivity to the leaves of the component tree so layout, typography, and content remain zero-bundle-cost HTML.',
        attribution: 'ARRRY Architecture Guidelines',
      },
      {
        type: 'heading',
        level: 2,
        id: 'rendering-strategies',
        text: '2. Match the Rendering Strategy to Data Volatility',
      },
      {
        type: 'paragraph',
        text: 'Choosing between static generation, incremental revalidation, and dynamic rendering should be driven by how often the underlying data changes and whether it depends on the incoming request.',
      },
      {
        type: 'table',
        headers: ['Strategy', 'Best Fit', 'Trade-Off'],
        rows: [
          [
            'Static Generation (SSG)',
            'Documentation, service pages, editorial articles',
            'Fastest TTFB and cacheability; updates on build or revalidation',
          ],
          [
            'Incremental Revalidation (ISR)',
            'Catalogs and frequently updated content feeds',
            'Balances cache speed with bounded staleness',
          ],
          [
            'Dynamic Server Rendering',
            'Authenticated dashboards and personalized views',
            'Always fresh per request; requires careful caching and DB tuning',
          ],
        ],
      },
      {
        type: 'heading',
        level: 2,
        id: 'typed-boundaries',
        text: '3. Enforce Runtime Validation at Every External Boundary',
      },
      {
        type: 'paragraph',
        text: 'TypeScript checks types at compile time, not when an API payload, environment variable, or content file is loaded at runtime. Pairing TypeScript with `zod` schemas ensures invalid data fails loudly and predictably before it reaches the UI.',
      },
      {
        type: 'code',
        language: 'typescript',
        filename: 'src/lib/validation/boundary.ts',
        code: `import { z } from 'zod';

const articleFilterSchema = z.object({
  category: z.string().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export function parseArticleFilter(input: unknown) {
  return articleFilterSchema.safeParse(input);
}`,
      },
      {
        type: 'callout',
        title: 'Key Takeaway',
        text: 'Treat architecture as a set of explicit boundaries: server vs. client, static vs. dynamic, and trusted internal types vs. untrusted external input.',
      },
      {
        type: 'heading',
        level: 2,
        id: 'checklist',
        text: '4. Practical Pre-Launch Architecture Checklist',
      },
      {
        type: 'list',
        ordered: false,
        items: [
          'Keep **Server Components** as the default for pages and content layouts.',
          'Validate environment variables, API inputs, and content registries with **Zod**.',
          'Separate canonical configuration (routes, slugs, metadata) from presentation components.',
          'Verify bundle size, keyboard navigation, and `prefers-reduced-motion` before shipping.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Planning a new platform or refactoring an existing product? Explore our [backend and API engineering](/services/backend-api-engineering) capabilities or [start a conversation](/contact?service=web-development) with the ARRRY team.',
      },
    ],
  },
  {
    id: 'art-practical-ai-products',
    slug: 'practical-ai-in-software-products',
    title: 'Practical Applications of AI in Software Products',
    excerpt:
      'Moving beyond generic chat interfaces: how engineering teams design grounded retrieval pipelines, deterministic guardrails, and measurable AI workflows.',
    category: 'artificial-intelligence',
    tags: ['ai-engineering', 'rag', 'architecture', 'security'],
    coverImage: {
      src: '/assets/images/blog/practical-ai-in-software-products.jpg',
      alt: 'Isometric illustration of retrieval-augmented AI architecture with structured document cards and schema validation nodes.',
      width: 1344,
      height: 756,
    },
    author: {
      name: 'ARRRY Engineering',
      role: 'AI & Systems Engineering',
    },
    status: 'published',
    publishedAt: '2026-12-04T09:00:00Z',
    readingTimeMinutes: 7,
    featured: false,
    seo: {
      title: 'Practical Applications of AI in Software Products',
      description:
        'How to architect reliable AI features using retrieval-augmented generation, structured outputs, and strict security boundaries.',
    },
    content: [
      {
        type: 'paragraph',
        text: 'Adding a language model to a software product rarely fails because the model is not smart enough. It fails when probabilistic outputs are wired directly into deterministic business workflows without grounding, validation, or fallback paths.',
      },
      {
        type: 'heading',
        level: 2,
        id: 'where-ai-fits',
        text: '1. Identify High-Leverage, Bounded Use Cases',
      },
      {
        type: 'paragraph',
        text: 'The most reliable AI features assist users in structured tasks where verification is fast and errors are recoverable:',
      },
      {
        type: 'list',
        ordered: false,
        items: [
          '**Semantic Search & Document Triage:** Retrieving relevant internal documentation or support records using Retrieval-Augmented Generation (RAG).',
          '**Structured Data Extraction:** Converting messy invoices, emails, or forms into validated JSON schemas.',
          '**Workflow Drafting:** Generating first-pass summaries or responses that a human reviews before sending.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        id: 'rag-grounding',
        text: '2. Ground Responses With Retrieval and Citations',
      },
      {
        type: 'paragraph',
        text: 'When a product answers questions over proprietary knowledge, rely on **retrieval-first pipelines** rather than model memory. Chunk documents cleanly, enforce user-level access permissions before retrieval—not after—and return source references alongside the generated answer.',
      },
      {
        type: 'heading',
        level: 2,
        id: 'structured-outputs',
        text: '3. Constrain Model Outputs With Schemas',
      },
      {
        type: 'paragraph',
        text: 'Whenever downstream application code consumes model output, parse and validate the response against a strict schema before executing any state change.',
      },
      {
        type: 'code',
        language: 'typescript',
        filename: 'src/lib/ai/triage-schema.ts',
        code: `import { z } from 'zod';

export const supportTriageSchema = z.object({
  category: z.enum(['billing', 'technical', 'account', 'other']),
  urgency: z.enum(['low', 'medium', 'high']),
  summary: z.string().min(10).max(280),
});`,
      },
      {
        type: 'callout',
        title: 'Security Rule for AI Features',
        text: 'Never trust model output as an authorization signal or raw SQL/HTML source. Treat every LLM response as untrusted external input.',
      },
      {
        type: 'paragraph',
        text: 'If you are evaluating grounded LLM workflows, explore our [AI & Machine Learning](/services/ai-machine-learning) and [Cybersecurity & QA](/services/cybersecurity-qa) practices, or [discuss your AI use case](/contact?service=ai-machine-learning) with ARRRY.',
      },
    ],
  },
  {
    id: 'art-api-design-principles',
    slug: 'api-design-and-backend-engineering',
    title: 'API Design & Backend Engineering Principles',
    excerpt:
      'Designing predictable HTTP APIs with strict input validation, consistent error envelopes, abuse protection, and automated contract tests.',
    category: 'software-engineering',
    tags: ['api-design', 'backend', 'typescript', 'testing'],
    author: {
      name: 'ARRRY Engineering',
      role: 'Backend & API Engineering',
    },
    coverImage: {
      src: '/assets/images/blog/api-design-and-backend-engineering.jpg',
      alt: 'Isometric illustration of modular API gateway blocks, validation shields, and structured data flows.',
      width: 1344,
      height: 756,
    },
    status: 'published',
    publishedAt: '2026-11-26T09:00:00Z',
    readingTimeMinutes: 5,
    featured: false,
    seo: {
      title: 'API Design & Backend Engineering Principles',
      description:
        'Core backend practices for predictable APIs: payload limits, Zod validation, consistent error contracts, rate limiting, and automated testing.',
    },
    content: [
      {
        type: 'paragraph',
        text: 'A well-designed API is predictable under both normal usage and failure. Clients—whether first-party web apps, mobile clients, or partner integrations—should never have to guess what a status code or error payload means.',
      },
      {
        type: 'heading',
        level: 2,
        id: 'consistent-envelopes',
        text: '1. Standardize Success and Error Envelopes',
      },
      {
        type: 'paragraph',
        text: 'Every endpoint should return a consistent JSON shape with explicit machine-readable error codes, human-safe messages, and zero leaked stack traces or internal file paths.',
      },
      {
        type: 'code',
        language: 'typescript',
        filename: 'src/lib/api-response.ts',
        code: `export interface ApiErrorPayload {
  ok: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}`,
      },
      {
        type: 'heading',
        level: 2,
        id: 'defense-in-depth',
        text: '2. Apply Defense in Depth on Public Endpoints',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Enforce payload size limits** before parsing JSON to prevent memory exhaustion.',
          '**Validate every field** with a shared server-side schema.',
          '**Apply rate limiting and bot verification** on unauthenticated write endpoints.',
          '**Redact sensitive fields** (`token`, `secret`, `authorization`) in structured server logs.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        id: 'contract-testing',
        text: '3. Test Failure Paths as Rigorously as Happy Paths',
      },
      {
        type: 'paragraph',
        text: 'Unit and integration tests should verify malformed JSON, oversized payloads, missing configuration (`503`), rate limits (`429`), and mocked downstream failures—ensuring the API never reports false success. Learn more about how we structure [backend and API engineering](/services/backend-api-engineering) alongside [automated QA and security testing](/services/cybersecurity-qa), or [reach out](/contact?service=backend-api-engineering) to review your API architecture.',
      },
    ],
  },
  {
    id: 'art-cloud-deployment-draft',
    slug: 'cloud-deployment-fundamentals-draft',
    title: 'Cloud Deployment Fundamentals for Production Teams',
    excerpt:
      'Internal editorial draft covering immutable builds, environment separation, and zero-downtime rollouts.',
    category: 'cloud-devops',
    tags: ['cloud-infrastructure', 'security', 'performance'],
    author: {
      name: 'ARRRY Engineering',
      role: 'Cloud & DevOps',
    },
    status: 'draft',
    publishedAt: '2026-12-15T09:00:00Z',
    readingTimeMinutes: 5,
    featured: false,
    seo: {
      title: 'Cloud Deployment Fundamentals (Draft)',
      description: 'Internal draft article not yet approved for public release.',
    },
    content: [
      {
        type: 'paragraph',
        text: 'Internal draft awaiting editorial review before public release.',
      },
    ],
  },
  {
    id: 'art-automation-scheduled',
    slug: 'workflow-automation-reliability-scheduled',
    title: 'Designing Reliable Business Workflow Automation',
    excerpt:
      'Scheduled editorial article exploring idempotent webhooks, retries, and human-in-the-loop checkpoints.',
    category: 'automation',
    tags: ['automation', 'architecture', 'backend'],
    author: {
      name: 'ARRRY Engineering',
      role: 'Automation & Systems',
    },
    status: 'scheduled',
    publishedAt: '2099-01-15T09:00:00Z',
    readingTimeMinutes: 6,
    featured: false,
    seo: {
      title: 'Designing Reliable Business Workflow Automation',
      description:
        'Scheduled article on idempotent webhooks, retries, and observability in workflow automation.',
    },
    content: [
      {
        type: 'paragraph',
        text: 'Scheduled for future publication; must remain hidden until its scheduled timestamp.',
      },
    ],
  },
]);
