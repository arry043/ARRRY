import type { ServiceSlug } from '@/config/services';

export type ProjectCategoryId =
  | 'websites'
  | 'web-applications'
  | 'mobile-applications'
  | 'ai-machine-learning'
  | 'automation'
  | 'custom-software';

export const projectCategoryLabels: Record<ProjectCategoryId, string> = {
  websites: 'Websites',
  'web-applications': 'Web Applications',
  'mobile-applications': 'Mobile Applications',
  'ai-machine-learning': 'AI & Machine Learning',
  automation: 'Automation',
  'custom-software': 'Custom Software',
};

export type ProjectType =
  | 'client'
  | 'internal'
  | 'self-initiated'
  | 'demonstration';

export const projectTypeLabels: Record<ProjectType, string> = {
  client: 'Client Project',
  internal: 'Internal ARRRY Product',
  'self-initiated': 'Self-Initiated Project',
  demonstration: 'Illustrative Demonstration',
};

export type PublicationStatus = 'published' | 'unpublished';

export interface ProjectImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface ProjectFeature {
  name: string;
  description: string;
  visual?: ProjectImageAsset;
}

export interface ProjectApproachStep {
  phase: string;
  responsibility: string;
}

export interface ProjectRecord {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: ProjectCategoryId;
  projectType: ProjectType;
  services: readonly ServiceSlug[];
  technologies: readonly string[];
  coverImage?: ProjectImageAsset;
  gallery?: readonly ProjectImageAsset[];
  overview: {
    summary: string;
    audience?: string;
  };
  problem: string;
  solution: readonly string[];
  features: readonly ProjectFeature[];
  approach?: readonly ProjectApproachStep[];
  outcomes: readonly string[];
  outcomeSummary?: string;
  projectUrl?: string;
  githubUrl?: string;
  publicationStatus: PublicationStatus;
  seo: {
    title: string;
    description: string;
  };
}

export const projectRecords: readonly ProjectRecord[] = [
  {
    slug: 'arrry-web-platform',
    title: 'ARRRY Official Web Platform',
    subtitle: 'Design System, Service Architecture & Interactive Product Demos',
    description:
      'ARRRY’s flagship web application built with Next.js App Router, TypeScript, Tailwind CSS v4, and a centralized Motion architecture.',
    category: 'web-applications',
    projectType: 'internal',
    services: [
      'web-development',
      'ui-ux-design',
      'ai-machine-learning',
      'cybersecurity-qa',
    ],
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Motion',
      'Zod',
      'Vitest',
    ],
    overview: {
      summary:
        'An editorial, server-first software studio platform designed to communicate ARRRY’s ten engineering disciplines and let visitors interact directly with simulated AI, dashboard, mobile, automation, and API workflows.',
      audience:
        'Startup founders, product leaders, and businesses evaluating an end-to-end software development partner.',
    },
    problem:
      'As an internal studio platform, ARRRY needed a web presence that avoided generic agency templates, strictly separated verified capabilities from unapproved claims, and demonstrated engineering craft directly in the browser.',
    solution: [
      'Defined centralized CSS custom properties and Tailwind v4 design tokens anchored to ARRRY’s white, teal, and charcoal palette.',
      'Architected a canonical service registry generating ten statically pre-rendered service detail pages with unique interactive hero visuals.',
      'Built a centralized Motion and reduced-motion accessibility system with per-route dynamic imports for five interactive product demonstrations.',
      'Configured strict TypeScript checks, ESLint, Vitest unit tests, HTTP security headers, and automated GitHub Actions CI.',
    ],
    features: [
      {
        name: 'Canonical Ten-Service Architecture',
        description:
          'Single-source TypeScript registry driving navigation, mega menu, footer links, sitemap, metadata, and ten statically generated service pages.',
      },
      {
        name: 'Interactive Product Demonstrations',
        description:
          'Self-contained, deterministic AI, Dashboard, Mobile, Automation, and API demos dynamically loaded per route to keep First Load JS lean.',
      },
      {
        name: 'Accessible Motion & Design System',
        description:
          'WCAG-conscious focus rings, semantic landmarks, 320px–1920px responsive grids, and automatic prefers-reduced-motion fallbacks.',
      },
    ],
    approach: [
      {
        phase: 'Brand & Design Tokens',
        responsibility:
          'Established fluid typography, spacing scale, color tokens, and flat/elevated surface rules.',
      },
      {
        phase: 'Core Architecture & Navigation',
        responsibility:
          'Implemented Next.js App Router foundations, environment validation, and responsive header/mega-menu/footer navigation.',
      },
      {
        phase: 'Service Pages & Interactive Demos',
        responsibility:
          'Built ten dedicated service pages paired with modular interactive demonstrations and unit test coverage.',
      },
      {
        phase: 'Quality & Security Verification',
        responsibility:
          'Configured CSP/HSTS headers, Vitest suites, and multi-viewport headless Chrome verification.',
      },
    ],
    outcomeSummary:
      'Delivered a statically optimized Next.js platform with ten SSG service routes, five interactive demos, and passing CI quality gates.',
    outcomes: [
      'All ten service categories and core studio routes statically pre-rendered with unique metadata and canonical URLs.',
      'Per-slug dynamic imports keep service route First Load JS compact while supporting rich interactive demos.',
      'Verified across mobile and desktop viewports (320px–1920px) with automated unit tests, strict typecheck, and ESLint.',
    ],
    githubUrl: 'https://github.com/arry043/ARRRY',
    publicationStatus: 'published',
    seo: {
      title: 'ARRRY Official Web Platform — Case Study',
      description:
        'How ARRRY designed and engineered its Next.js, TypeScript, and Motion platform with ten service routes and interactive demonstrations.',
    },
  },
  {
    slug: 'client-portal-draft',
    title: 'Client Operations Portal (Pending Approval)',
    subtitle: 'Unpublished draft awaiting client release approval',
    description:
      'Internal placeholder demonstrating unpublished project exclusion until client sign-off and verified assets are supplied.',
    category: 'custom-software',
    projectType: 'client',
    services: ['custom-software', 'backend-api-engineering'],
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL'],
    overview: {
      summary: 'Awaiting client sign-off before public case study release.',
    },
    problem: 'Pending client approval.',
    solution: ['Pending client approval.'],
    features: [
      {
        name: 'Pending',
        description: 'Awaiting verified publication details.',
      },
    ],
    outcomes: ['Pending verification.'],
    publicationStatus: 'unpublished',
    seo: {
      title: 'Draft Case Study',
      description: 'Unpublished project record.',
    },
  },
] as const;

export function getPublishedProjects(): readonly ProjectRecord[] {
  return projectRecords.filter(
    (project) => project.publicationStatus === 'published',
  );
}

export function getPublishedProjectBySlug(
  slug: string,
): ProjectRecord | undefined {
  return getPublishedProjects().find((project) => project.slug === slug);
}

export function getPublishedCategories(): readonly ProjectCategoryId[] {
  const seen = new Set<ProjectCategoryId>();
  for (const project of getPublishedProjects()) {
    seen.add(project.category);
  }
  return Array.from(seen);
}

export function filterPublishedProjectsByCategory(
  category?: string | null,
): readonly ProjectRecord[] {
  const published = getPublishedProjects();
  if (!category || category === 'all') return published;
  return published.filter((project) => project.category === category);
}

export function getRelatedPublishedProjects(
  currentSlug: string,
): readonly ProjectRecord[] {
  return getPublishedProjects().filter((project) => project.slug !== currentSlug);
}
