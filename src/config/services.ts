export const serviceSlugs = [
  'ai-machine-learning',
  'web-development',
  'mobile-app-development',
  'custom-software',
  'ui-ux-design',
  'cloud-devops',
  'backend-api-engineering',
  'automation',
  'cybersecurity-qa',
  'maintenance-support',
] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

export type ServiceClusterId = 'core-ai' | 'product-experience' | 'systems-intelligence' | 'infrastructure-care';

export interface ServiceCategory {
  id: string;
  slug: ServiceSlug;
  title: string;
  shortName: string;
  shortDescription: string;
  route: `/services/${ServiceSlug}`;
  cluster: ServiceClusterId;
  isCore?: boolean;
  relatedSlugs: readonly ServiceSlug[];
  seoTitle: string;
  seoDescription: string;
}

export const serviceCategories: readonly ServiceCategory[] = [
  {
    id: '01',
    slug: 'ai-machine-learning',
    title: 'AI & Machine Learning',
    shortName: 'AI & ML',
    shortDescription:
      'AI-powered applications, autonomous agents, LLM & RAG integrations, and predictive systems.',
    route: '/services/ai-machine-learning',
    cluster: 'core-ai',
    isCore: true,
    relatedSlugs: [
      'backend-api-engineering',
      'custom-software',
      'cloud-devops',
      'automation',
    ],
    seoTitle: 'AI & Machine Learning Development Services',
    seoDescription:
      'Build intelligent products, LLM & RAG pipelines, AI assistants, and workflow automation integrated securely with your business systems.',
  },
  {
    id: '02',
    slug: 'web-development',
    title: 'Web Development',
    shortName: 'Web Development',
    shortDescription:
      'Full-stack web applications, SaaS platforms, dashboards, and high-performance websites.',
    route: '/services/web-development',
    cluster: 'product-experience',
    relatedSlugs: [
      'ui-ux-design',
      'backend-api-engineering',
      'cloud-devops',
      'maintenance-support',
    ],
    seoTitle: 'Custom Web & Next.js Development Services',
    seoDescription:
      'Fast, responsive, and accessible websites, SaaS platforms, customer portals, and web applications engineered with React, Next.js, and TypeScript.',
  },
  {
    id: '03',
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    shortName: 'Mobile Apps',
    shortDescription:
      'Native iOS, Android, React Native, and Flutter applications with scalable mobile backends.',
    route: '/services/mobile-app-development',
    cluster: 'product-experience',
    relatedSlugs: [
      'backend-api-engineering',
      'ui-ux-design',
      'cloud-devops',
      'maintenance-support',
    ],
    seoTitle: 'Mobile App Development (iOS, Android & Flutter)',
    seoDescription:
      'Cross-platform iOS and Android mobile applications engineered with React Native, Expo, and Flutter, connected to reliable APIs.',
  },
  {
    id: '04',
    slug: 'custom-software',
    title: 'Software & Custom Solutions',
    shortName: 'Custom Software',
    shortDescription:
      'Tailored enterprise software, CRM/ERP platforms, internal business tools, and workflow systems.',
    route: '/services/custom-software',
    cluster: 'systems-intelligence',
    relatedSlugs: [
      'backend-api-engineering',
      'ui-ux-design',
      'automation',
      'cloud-devops',
    ],
    seoTitle: 'Custom Software Development Company & Solutions',
    seoDescription:
      'Purpose-built business applications, management systems, internal tools, and customer portals tailored to how your organization operates.',
  },
  {
    id: '05',
    slug: 'ui-ux-design',
    title: 'UI/UX & Product Design',
    shortName: 'UI/UX Design',
    shortDescription:
      'Product design, wireframing, interactive prototypes, UX research, and scalable design systems.',
    route: '/services/ui-ux-design',
    cluster: 'product-experience',
    relatedSlugs: [
      'web-development',
      'mobile-app-development',
      'custom-software',
      'cybersecurity-qa',
    ],
    seoTitle: 'UI/UX & Digital Product Design Agency',
    seoDescription:
      'Intuitive, accessible digital product design spanning user flows, wireframes, interactive prototypes, design systems, and developer handoff.',
  },
  {
    id: '06',
    slug: 'cloud-devops',
    title: 'Cloud, DevOps & Infrastructure',
    shortName: 'Cloud & DevOps',
    shortDescription:
      'Cloud architecture, CI/CD automation, containerization, and reliability engineering.',
    route: '/services/cloud-devops',
    cluster: 'infrastructure-care',
    relatedSlugs: [
      'backend-api-engineering',
      'cybersecurity-qa',
      'maintenance-support',
      'web-development',
    ],
    seoTitle: 'Cloud, DevOps & CI/CD Engineering Services',
    seoDescription:
      'Cloud deployment, CI/CD pipelines, Docker containerization, environment management, and observability to keep applications reliable.',
  },
  {
    id: '07',
    slug: 'backend-api-engineering',
    title: 'Backend & API Engineering',
    shortName: 'Backend & APIs',
    shortDescription:
      'REST & GraphQL APIs, microservices, database architecture, and real-time systems.',
    route: '/services/backend-api-engineering',
    cluster: 'systems-intelligence',
    relatedSlugs: [
      'ai-machine-learning',
      'web-development',
      'cloud-devops',
      'cybersecurity-qa',
    ],
    seoTitle: 'Backend & API Development Services',
    seoDescription:
      'Resilient server-side logic, REST and GraphQL APIs, PostgreSQL database modeling, authentication, and third-party integrations.',
  },
  {
    id: '08',
    slug: 'automation',
    title: 'Automation & Digital Transformation',
    shortName: 'Automation',
    shortDescription:
      'Business process automation, AI workflows, third-party integrations, and legacy modernization.',
    route: '/services/automation',
    cluster: 'systems-intelligence',
    relatedSlugs: [
      'ai-machine-learning',
      'custom-software',
      'backend-api-engineering',
      'maintenance-support',
    ],
    seoTitle: 'Business Process Automation & AI Workflows',
    seoDescription:
      'Reduce repetitive manual work by connecting business systems, event triggers, notifications, and AI-assisted workflows.',
  },
  {
    id: '09',
    slug: 'cybersecurity-qa',
    title: 'Cybersecurity & Quality Assurance',
    shortName: 'Cybersecurity & QA',
    shortDescription:
      'Application security audits, vulnerability assessments, automated testing, and QA.',
    route: '/services/cybersecurity-qa',
    cluster: 'infrastructure-care',
    relatedSlugs: [
      'backend-api-engineering',
      'cloud-devops',
      'web-development',
      'maintenance-support',
    ],
    seoTitle: 'Application Security & Software QA Services',
    seoDescription:
      'Systematic functional, regression, API, accessibility, and security-focused engineering checks to improve software reliability.',
  },
  {
    id: '10',
    slug: 'maintenance-support',
    title: 'Maintenance & Technical Support',
    shortName: 'Maintenance & Support',
    shortDescription:
      'Ongoing monitoring, upgrades, troubleshooting, and continuous software evolution.',
    route: '/services/maintenance-support',
    cluster: 'infrastructure-care',
    relatedSlugs: [
      'cloud-devops',
      'cybersecurity-qa',
      'web-development',
      'custom-software',
    ],
    seoTitle: 'Software Maintenance & Technical Support',
    seoDescription:
      'Keep websites and software applications updated, secure, and dependable with dependency upgrades, bug resolution, and continuous enhancements.',
  },
] as const;

export function isServiceSlug(value: string): value is ServiceSlug {
  return (serviceSlugs as readonly string[]).includes(value);
}

export function getServiceBySlug(slug: string): ServiceCategory | undefined {
  return serviceCategories.find((service) => service.slug === slug);
}

export function getServiceRoute(slug: ServiceSlug): `/services/${ServiceSlug}` {
  return `/services/${slug}`;
}

export function getRelatedServices(slug: ServiceSlug): readonly ServiceCategory[] {
  const current = getServiceBySlug(slug);
  if (!current) return [];
  return current.relatedSlugs
    .filter((relatedSlug) => relatedSlug !== slug)
    .map((relatedSlug) => getServiceBySlug(relatedSlug))
    .filter((item): item is ServiceCategory => Boolean(item));
}
