export interface ProcessStage {
  number: string;
  id: string;
  name: string;
  shortIntro: string;
  explanation: string;
  activities: readonly string[];
  deliverables: readonly string[];
}

export interface ProcessFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const processStages: readonly ProcessStage[] = [
  {
    number: '01',
    id: 'discovery',
    name: 'Discovery',
    shortIntro: 'Understand the idea, business context, and core goals.',
    explanation:
      'Every project begins by aligning on what you are trying to build, who will use it, and what problem it needs to solve in practice.',
    activities: [
      'Initial discussion',
      'Problem identification',
      'Business context review',
      'Target audience alignment',
      'Project objectives definition',
    ],
    deliverables: ['Shared discovery notes', 'Initial goal summary'],
  },
  {
    number: '02',
    id: 'requirement-analysis',
    name: 'Requirement Analysis',
    shortIntro: 'Turn initial ideas into clear, actionable software requirements.',
    explanation:
      'We translate goals into concrete functional and non-functional requirements, identifying user roles, data boundaries, and external integrations early.',
    activities: [
      'Functional requirements',
      'Non-functional requirements',
      'User roles & permissions',
      'Core feature breakdown',
      'Integrations & technical constraints',
      'Scope clarification',
    ],
    deliverables: ['Structured requirement outline', 'Integration & constraint list'],
  },
  {
    number: '03',
    id: 'planning',
    name: 'Planning',
    shortIntro: 'Define technical architecture, milestones, and execution priorities.',
    explanation:
      'Once requirements are understood, we select an appropriate stack, structure system boundaries, and organize work into practical delivery phases.',
    activities: [
      'Technical architecture',
      'Technology selection',
      'Project milestones',
      'Development priorities',
      'Resource & specialist planning',
      'Delivery sequencing',
    ],
    deliverables: ['Architecture overview', 'Phased delivery plan'],
  },
  {
    number: '04',
    id: 'ui-ux-design',
    name: 'UI/UX Design',
    shortIntro: 'Design user flows, wireframes, and interfaces before full build.',
    explanation:
      'We map navigation paths, information architecture, and responsive layouts early so engineering builds from validated interface decisions.',
    activities: [
      'Information architecture',
      'User flows',
      'Wireframes',
      'Interface design',
      'Responsive layouts',
      'Design review',
    ],
    deliverables: ['User flow maps', 'Responsive UI screens & component specs'],
  },
  {
    number: '05',
    id: 'development',
    name: 'Development',
    shortIntro: 'Engineer frontend, backend, data, AI, and automation layers.',
    explanation:
      'We build the application iteratively using typed, maintainable codebases—connecting user interfaces, server logic, databases, and third-party APIs.',
    activities: [
      'Frontend development',
      'Backend development',
      'Database integration',
      'API development',
      'Third-party integrations',
      'AI & automation integration (where required)',
    ],
    deliverables: ['Version-controlled codebase', 'Integrated staging builds'],
  },
  {
    number: '06',
    id: 'testing-qa',
    name: 'Testing & QA',
    shortIntro: 'Verify functionality, responsiveness, error handling, and quality.',
    explanation:
      'Before release, we test core user journeys, API validation boundaries, cross-browser layouts, accessibility fundamentals, and performance behavior.',
    activities: [
      'Functional testing',
      'Integration testing',
      'Responsive testing',
      'Cross-browser testing',
      'Error handling verification',
      'Security-focused code checks',
      'Performance checks',
    ],
    deliverables: ['Automated test checks', 'Pre-release QA verification'],
  },
  {
    number: '07',
    id: 'deployment',
    name: 'Deployment',
    shortIntro: 'Configure production environments and release the application cleanly.',
    explanation:
      'We prepare production environment variables, domain and hosting configuration, security headers, and post-deploy verification checks.',
    activities: [
      'Production configuration',
      'Environment setup',
      'Deployment execution',
      'Domain & hosting configuration',
      'Release verification',
      'Basic monitoring setup (where applicable)',
    ],
    deliverables: ['Live production deployment', 'Environment & release checklist'],
  },
  {
    number: '08',
    id: 'maintenance-support',
    name: 'Maintenance & Support',
    shortIntro: 'Keep software reliable and evolving within the agreed engagement.',
    explanation:
      'After launch, ARRRY supports ongoing stability through targeted bug fixes, dependency upgrades, performance tuning, and planned feature enhancements.',
    activities: [
      'Bug fixes',
      'Dependency updates',
      'Targeted improvements',
      'Health monitoring reviews',
      'Performance optimization',
      'Incremental feature enhancements',
      'Technical support',
    ],
    deliverables: ['Controlled update releases', 'Ongoing technical documentation'],
  },
] as const;

export const processTimelineNodes = [
  { id: 'idea', label: 'Idea', detail: 'Initial vision & problem statement' },
  { id: 'discovery', label: 'Discovery', detail: 'Goals, users & business context' },
  { id: 'requirements', label: 'Requirements', detail: 'Roles, features & constraints' },
  { id: 'planning', label: 'Planning', detail: 'Architecture & delivery phases' },
  { id: 'design', label: 'Design', detail: 'Flows, wireframes & UI system' },
  { id: 'development', label: 'Development', detail: 'Frontend, backend, AI & APIs' },
  { id: 'qa', label: 'QA', detail: 'Functional, responsive & security checks' },
  { id: 'deployment', label: 'Deployment', detail: 'Production launch & verification' },
  { id: 'growth', label: 'Growth', detail: 'Maintenance, updates & evolution' },
] as const;

export const processCollaborationPoints = [
  {
    title: 'Requirement Clarification',
    description:
      'Ambiguities and edge cases are surfaced early so scope stays clear before engineering effort is committed.',
  },
  {
    title: 'Progress Communication',
    description:
      'Regular milestone check-ins and staging previews let you review real working software as modules come together.',
  },
  {
    title: 'Feedback & Review',
    description:
      'Design and build checkpoints ensure interface decisions and business logic align with your expectations.',
  },
  {
    title: 'Change Discussions & Delivery Coordination',
    description:
      'When priorities shift, we evaluate scope impact transparently and coordinate any additional specialist input required.',
  },
] as const;

export const processFaqs: readonly ProcessFaqItem[] = [
  {
    id: 'proc-all-stages',
    question: 'Does every project go through all eight stages identically?',
    answer:
      'The eight stages represent our complete lifecycle framework. Smaller, well-defined projects may move through Discovery and Planning quickly, while larger platforms require deeper Requirement Analysis, UI/UX prototyping, and multi-specialist coordination.',
  },
  {
    id: 'proc-existing-design',
    question: 'What if we already have UI/UX designs or an existing codebase?',
    answer:
      'We adapt to where your project stands. If validated designs or an existing backend already exist, we review them during Discovery and Requirement Analysis and integrate directly into Development and QA.',
  },
  {
    id: 'proc-timelines',
    question: 'When can you share an estimated project timeline?',
    answer:
      'Realistic timelines depend on scope, integrations, and complexity. We share an honest delivery plan after evaluating your requirements during Discovery and Planning rather than guessing upfront.',
  },
  {
    id: 'proc-maintenance',
    question: 'Is post-launch maintenance included automatically?',
    answer:
      'Ongoing maintenance and feature support are scoped according to the agreed engagement—ranging from launch handover documentation to structured ongoing support.',
  },
] as const;
