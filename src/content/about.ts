export interface AboutPrinciple {
  number: string;
  title: string;
  description: string;
}

export const aboutContent = {
  hero: {
    eyebrow: 'ABOUT ARRRY',
    headline: 'Building Technology Around Your Vision.',
    description:
      'ARRRY is a software development studio that helps businesses, startups, and founders turn ideas into reliable digital products—from early strategy and interface design through engineering, deployment, and ongoing care.',
  },
  introduction: {
    eyebrow: 'WHO WE ARE',
    headline: 'One accountable delivery partner across the full software lifecycle',
    paragraphs: [
      'Software projects rarely succeed on code alone. They depend on understanding the underlying business workflow, structuring clear user experiences, choosing maintainable technical foundations, and verifying every release before users depend on it.',
      'ARRRY works directly with clients as a focused software delivery partner. Depending on project scope and complexity, ARRRY coordinates the right mix of internal engineering, design, and specialist contributors—giving you one cohesive point of accountability without forcing you to manage fragmented freelancers.',
    ],
    highlights: [
      'Discovery and requirement scoping grounded in real operational constraints',
      'Coordinated specialist capacity across AI, UI/UX, full-stack web, mobile, and cloud',
      'Transparent communication and maintainable codebases built for long-term ownership',
    ],
  },
  mission: {
    label: 'Our Mission',
    statement:
      'Turn complex business ideas into clear, dependable, and well-engineered software products that teams and customers can rely on every day.',
  },
  vision: {
    label: 'Our Vision',
    statement:
      'Bridge thoughtful product design, practical AI, and disciplined software engineering so growing organizations can adopt modern technology without unnecessary complexity.',
  },
  principles: [
    {
      number: '01',
      title: 'Understand Before Building',
      description:
        'Clarify user needs, operational rules, and technical boundaries before writing production code.',
    },
    {
      number: '02',
      title: 'Clear Communication',
      description:
        'Share scope trade-offs, progress updates, and technical decisions in plain, honest language.',
    },
    {
      number: '03',
      title: 'Purposeful Design',
      description:
        'Design interfaces around clarity, accessibility, and real workflows rather than surface decoration.',
    },
    {
      number: '04',
      title: 'Maintainable Engineering',
      description:
        'Favor typed, modular architectures and proven technologies that future engineers can extend safely.',
    },
    {
      number: '05',
      title: 'Quality & Testing',
      description:
        'Validate functionality, responsive layouts, input boundaries, and accessibility systematically.',
    },
    {
      number: '06',
      title: 'Transparent Delivery',
      description:
        'Present only verified capabilities and realistic constraints—without inflated metrics or hidden handoffs.',
    },
    {
      number: '07',
      title: 'Long-Term Support',
      description:
        'Remain available after launch for controlled upgrades, troubleshooting, and iterative product evolution.',
    },
  ] satisfies readonly AboutPrinciple[],
  deliveryModel: {
    eyebrow: 'COORDINATED DELIVERY',
    title: 'How one accountable partner coordinates every discipline',
    description:
      'Whether a project needs a lean product team or additional specialized contributors, ARRRY aligns strategy, design, engineering, QA, and deployment under one unified workflow.',
    lanes: [
      {
        stage: '01 · Strategy & Scope',
        roles: 'Product Discovery · Requirement Analysis',
        outcome: 'Clear priorities & architecture plan',
      },
      {
        stage: '02 · Design & Experience',
        roles: 'UX Flows · UI Design · Prototyping',
        outcome: 'Accessible, build-ready interface specs',
      },
      {
        stage: '03 · Engineering & AI',
        roles: 'Frontend · Backend · Mobile · AI Specialists',
        outcome: 'Tested, modular application code',
      },
      {
        stage: '04 · Verification & Care',
        roles: 'QA Testing · Cloud Deployment · Support',
        outcome: 'Reliable production operation & updates',
      },
    ],
  },
} as const;
