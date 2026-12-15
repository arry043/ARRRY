import { z } from 'zod';

export const blogCategoryIds = [
  'artificial-intelligence',
  'web-development',
  'mobile-development',
  'software-engineering',
  'ui-ux-design',
  'cloud-devops',
  'automation',
  'technology-insights',
] as const;

export type BlogCategoryId = (typeof blogCategoryIds)[number];

export interface BlogCategoryDefinition {
  id: BlogCategoryId;
  label: string;
  description: string;
}

export const blogCategoryRegistry: Record<BlogCategoryId, BlogCategoryDefinition> = {
  'artificial-intelligence': {
    id: 'artificial-intelligence',
    label: 'Artificial Intelligence',
    description:
      'Practical LLM architectures, retrieval pipelines, evaluation, and AI integration patterns.',
  },
  'web-development': {
    id: 'web-development',
    label: 'Web Development',
    description:
      'Modern web application architecture, React Server Components, performance, and type safety.',
  },
  'mobile-development': {
    id: 'mobile-development',
    label: 'Mobile Development',
    description:
      'Cross-platform and native mobile engineering, offline resilience, and release workflows.',
  },
  'software-engineering': {
    id: 'software-engineering',
    label: 'Software Engineering',
    description:
      'API design, domain modeling, testing strategies, and maintainable backend systems.',
  },
  'ui-ux-design': {
    id: 'ui-ux-design',
    label: 'UI/UX & Design',
    description:
      'Design systems, accessibility, interaction design, and product clarity.',
  },
  'cloud-devops': {
    id: 'cloud-devops',
    label: 'Cloud & DevOps',
    description:
      'Deployment pipelines, observability, infrastructure reliability, and security baselines.',
  },
  automation: {
    id: 'automation',
    label: 'Automation',
    description:
      'Workflow orchestration, deterministic integrations, and operational efficiency.',
  },
  'technology-insights': {
    id: 'technology-insights',
    label: 'Technology Insights',
    description:
      'Build-vs-buy decisions, technical strategy, and software delivery trade-offs.',
  },
};

export const blogTagIds = [
  'architecture',
  'nextjs',
  'typescript',
  'ai-engineering',
  'rag',
  'api-design',
  'backend',
  'security',
  'performance',
  'testing',
  'design-systems',
  'accessibility',
  'cloud-infrastructure',
  'automation',
  'product-strategy',
] as const;

export type BlogTagId = (typeof blogTagIds)[number];

export const blogTagLabels: Record<BlogTagId, string> = {
  architecture: 'Architecture',
  nextjs: 'Next.js',
  typescript: 'TypeScript',
  'ai-engineering': 'AI Engineering',
  rag: 'RAG',
  'api-design': 'API Design',
  backend: 'Backend',
  security: 'Security',
  performance: 'Performance',
  testing: 'Testing',
  'design-systems': 'Design Systems',
  accessibility: 'Accessibility',
  'cloud-infrastructure': 'Cloud Infrastructure',
  automation: 'Automation',
  'product-strategy': 'Product Strategy',
};

export const blogPublishingStatuses = [
  'draft',
  'published',
  'scheduled',
  'archived',
] as const;

export type BlogPublishingStatus = (typeof blogPublishingStatuses)[number];

const safeAssetPathSchema = z
  .string()
  .min(1)
  .refine(
    (value) => value.startsWith('/') || value.startsWith('https://'),
    'Asset path must be a root-relative path (/) or https:// URL.',
  );

const isoDateStringSchema = z
  .string()
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    'Must be a valid ISO 8601 date string.',
  );

export const blogImageAssetSchema = z.object({
  src: safeAssetPathSchema,
  alt: z.string().min(5).max(200),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().min(1).max(240).optional(),
});

export type BlogImageAsset = z.infer<typeof blogImageAssetSchema>;

export const blogContentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('paragraph'),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    text: z.string().min(2).max(160),
  }),
  z.object({
    type: z.literal('list'),
    ordered: z.boolean(),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal('code'),
    language: z.string().min(1).max(40),
    filename: z.string().min(1).max(120).optional(),
    code: z.string().min(1),
  }),
  z.object({
    type: z.literal('blockquote'),
    quote: z.string().min(1),
    attribution: z.string().min(1).max(120).optional(),
  }),
  z.object({
    type: z.literal('table'),
    headers: z.array(z.string().min(1)).min(2),
    rows: z.array(z.array(z.string().min(1)).min(2)).min(1),
  }),
  z.object({
    type: z.literal('image'),
    src: safeAssetPathSchema,
    alt: z.string().min(5).max(200),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    caption: z.string().min(1).max(240).optional(),
  }),
  z.object({
    type: z.literal('callout'),
    title: z.string().min(2).max(120),
    text: z.string().min(1),
  }),
]);

export type BlogContentBlock = z.infer<typeof blogContentBlockSchema>;

export const blogArticleSchema = z
  .object({
    id: z.string().min(2).max(80),
    slug: z
      .string()
      .min(3)
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug must be lowercase kebab-case.',
      ),
    title: z.string().min(10).max(160),
    excerpt: z.string().min(20).max(320),
    category: z.enum(blogCategoryIds),
    tags: z
      .array(z.enum(blogTagIds))
      .min(1)
      .max(6)
      .refine((items) => new Set(items).size === items.length, {
        message: 'Article tags must not contain duplicates.',
      }),
    coverImage: blogImageAssetSchema.optional(),
    author: z.object({
      name: z.string().min(2).max(80),
      role: z.string().min(2).max(100),
    }),
    status: z.enum(blogPublishingStatuses),
    publishedAt: isoDateStringSchema,
    updatedAt: isoDateStringSchema.optional(),
    readingTimeMinutes: z.number().int().min(1).max(60),
    featured: z.boolean().default(false),
    content: z.array(blogContentBlockSchema).min(1),
    seo: z.object({
      title: z.string().min(10).max(160),
      description: z.string().min(20).max(320),
    }),
  })
  .superRefine((article, ctx) => {
    if (article.updatedAt) {
      const pubTime = Date.parse(article.publishedAt);
      const updTime = Date.parse(article.updatedAt);
      if (updTime < pubTime) {
        ctx.addIssue({
          code: 'custom',
          path: ['updatedAt'],
          message: 'updatedAt cannot be earlier than publishedAt.',
        });
      }
    }

    const headingIds = new Set<string>();
    for (const block of article.content) {
      if (block.type === 'heading') {
        if (headingIds.has(block.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['content'],
            message: `Duplicate heading id "${block.id}" within article "${article.slug}".`,
          });
        }
        headingIds.add(block.id);
      } else if (block.type === 'table') {
        const expectedCols = block.headers.length;
        for (const row of block.rows) {
          if (row.length !== expectedCols) {
            ctx.addIssue({
              code: 'custom',
              path: ['content'],
              message: `Table row column count (${row.length}) does not match headers (${expectedCols}).`,
            });
          }
        }
      }
    }
  });

export type BlogArticle = z.infer<typeof blogArticleSchema>;

export function validateBlogRegistry(
  articles: readonly BlogArticle[],
): readonly BlogArticle[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  return articles.map((article, index) => {
    const parsed = blogArticleSchema.safeParse(article);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      throw new Error(`Invalid blog article at index ${index}: ${issues}`);
    }

    if (seenIds.has(parsed.data.id)) {
      throw new Error(`Duplicate blog article id: "${parsed.data.id}"`);
    }
    seenIds.add(parsed.data.id);

    if (seenSlugs.has(parsed.data.slug)) {
      throw new Error(`Duplicate blog article slug: "${parsed.data.slug}"`);
    }
    seenSlugs.add(parsed.data.slug);

    return parsed.data;
  });
}
