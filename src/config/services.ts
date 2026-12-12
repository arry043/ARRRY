export interface ServiceCategory {
  slug: string;
  title: string;
  shortDescription: string;
  isCore?: boolean;
}

export const serviceCategories: readonly ServiceCategory[] = [
  {
    slug: 'ai-machine-learning',
    title: 'AI & Machine Learning',
    shortDescription:
      'AI-powered applications, autonomous agents, LLM & RAG integrations, and predictive systems.',
    isCore: true,
  },
  {
    slug: 'web-development',
    title: 'Web Development',
    shortDescription:
      'Full-stack web applications, SaaS platforms, dashboards, and high-performance websites.',
  },
  {
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    shortDescription:
      'Native iOS, Android, React Native, and Flutter applications with scalable mobile backends.',
  },
  {
    slug: 'custom-software',
    title: 'Software & Custom Solutions',
    shortDescription:
      'Tailored enterprise software, CRM/ERP platforms, internal business tools, and workflow systems.',
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX & Product Design',
    shortDescription:
      'Product design, wireframing, interactive prototypes, UX research, and scalable design systems.',
  },
  {
    slug: 'cloud-devops',
    title: 'Cloud, DevOps & Infrastructure',
    shortDescription:
      'Cloud architecture, CI/CD automation, containerization, and reliability engineering.',
  },
  {
    slug: 'backend-api-engineering',
    title: 'Backend & API Engineering',
    shortDescription:
      'REST & GraphQL APIs, microservices, database architecture, and real-time systems.',
  },
  {
    slug: 'automation',
    title: 'Automation & Digital Transformation',
    shortDescription:
      'Business process automation, AI workflows, third-party integrations, and legacy modernization.',
  },
  {
    slug: 'cybersecurity-qa',
    title: 'Cybersecurity & Quality Assurance',
    shortDescription:
      'Application security audits, vulnerability assessments, automated testing, and QA.',
  },
  {
    slug: 'maintenance-support',
    title: 'Maintenance & Technical Support',
    shortDescription:
      'Ongoing monitoring, upgrades, troubleshooting, and continuous software evolution.',
  },
] as const;

export function getServiceBySlug(slug: string): ServiceCategory | undefined {
  return serviceCategories.find((service) => service.slug === slug);
}
