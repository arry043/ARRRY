import {
  validateBlogRegistry,
  type BlogArticle,
} from '@/lib/content/blog-schema';

/**
 * Service-led article cluster (SEO Phase B). Each article links in-body to
 * its matching service page and to related articles, and carries complete
 * author, date and cover metadata. No client claims or metrics are stated.
 */
const author = {
  name: 'ARRRY Engineering',
  role: 'Product & Systems Engineering',
};

type Block = BlogArticle['content'][number];
const p = (text: string): Block => ({ type: 'paragraph', text });
const h = (id: string, text: string): Block => ({
  type: 'heading',
  level: 2,
  id,
  text,
});

export const serviceBlogArticles: readonly BlogArticle[] =
  validateBlogRegistry([
    {
      id: 'art-mobile-app-planning-guide',
      slug: 'mobile-app-planning-guide',
      title: 'How to Plan a Mobile App: Scope, Architecture and Release',
      excerpt:
        'A practical planning guide for mobile products, from defining the first release to architecture, offline behaviour, analytics and store submission.',
      category: 'mobile-development',
      tags: ['mobile', 'planning', 'architecture', 'release'],
      coverImage: {
        src: '/assets/images/blog/mobile-app-planning-guide.svg',
        alt: 'Mobile App Planning Guide cover by ARRRY with a phone outline.',
        width: 1344,
        height: 756,
      },
      author,
      status: 'published',
      publishedAt: '2026-12-16T09:00:00Z',
      readingTimeMinutes: 5,
      featured: false,
      seo: {
        title: 'How to Plan a Mobile App: Scope, Architecture and Release',
        description:
          'Plan a mobile app with a focused first release, sound architecture, offline and analytics decisions, and a calm store-release process.',
      },
      content: [
        p('A mobile app succeeds or fails long before the first screen is designed. The planning work that matters is deciding who the app is for, which single workflow must feel effortless, and what can safely wait for a later release. This guide explains how ARRRY approaches that planning in our [mobile app development](/services/mobile-app-development) work.'),
        h('define-first-release', '1. Define the First Release Around One Workflow'),
        p('Write the first release as one complete user journey, not as a list of features. If a field team needs to capture inspections, the journey is sign in, see assigned work, capture evidence, submit, and confirm receipt. Everything that does not serve that journey, however attractive, belongs on a later list. A narrow first release is not a smaller ambition; it is how you learn from real users before spending on secondary features.'),
        p('Decide at the same time which platforms the first release truly needs. Supporting iOS and Android together is often right for consumer products, while an internal tool may only need one platform. The answer changes design effort, testing devices and store-review work, so it should be an explicit decision rather than a default.'),
        h('architecture-and-data', '2. Settle Architecture and Data Decisions Early'),
        p('Mobile architecture decisions are expensive to reverse. Agree how authentication works, where data is stored on the device, what happens without a network connection, and how conflicts are resolved when two people edit the same record. Offline behaviour deserves special attention: queueing writes with clear sync status is usually better than pretending the network is always available.'),
        p('The app is only half of the system. The API behind it needs versioning, pagination, idempotent writes and sensible error shapes, which we cover in [API design and backend engineering](/blog/api-design-and-backend-engineering). Planning the app and its API together prevents the common pattern where the client works around backend gaps with fragile local logic.'),
        h('design-and-prototype', '3. Prototype the Risky Screens First'),
        p('Not every screen needs a polished prototype. Prototype the screens where users might hesitate: onboarding, permissions, payment, error recovery and empty states. Testing those flows with a handful of representative users finds wording and sequencing problems while they are still cheap to fix. Our approach to this stage is described in [UI/UX design for software products](/blog/ui-ux-design-for-software-products).'),
        h('quality-and-release', '4. Plan Quality, Analytics and Release From Day One'),
        p('Decide which events prove the app is working, such as completed submissions rather than screen views, and instrument them before launch. Set up crash reporting, staged rollouts and a rollback plan, and keep store listing assets, privacy declarations and review notes ready before submission week. Releases should be routine: small, frequent and reversible.'),
        p('Finally, budget for life after launch. Operating system updates, device changes, dependency upgrades and user feedback all require ongoing work. Planning that maintenance honestly, as part of the product rather than as a surprise, is what keeps a mobile app reliable in its second year as well as its first.'),
      ],
    },
    {
      id: 'art-ui-ux-design-software-products',
      slug: 'ui-ux-design-for-software-products',
      title: 'UI/UX Design for Software Products: Flows, Prototypes and Systems',
      excerpt:
        'How user flows, prototypes, accessibility and design systems turn complex software into products people can use with confidence.',
      category: 'ui-ux-design',
      tags: ['ui-ux', 'design-systems', 'accessibility', 'prototyping'],
      coverImage: {
        src: '/assets/images/blog/ui-ux-design-for-software-products.svg',
        alt: 'UI/UX Design for Software Products cover by ARRRY.',
        width: 1344,
        height: 756,
      },
      author,
      status: 'published',
      publishedAt: '2026-12-16T09:05:00Z',
      readingTimeMinutes: 5,
      featured: false,
      seo: {
        title: 'UI/UX Design for Software Products: Flows, Prototypes and Systems',
        description:
          'A practical guide to UI/UX design for software: user flows, prototypes, accessibility, empty states and design systems that scale.',
      },
      content: [
        p('Good interface design for software is mostly invisible. Users notice it only when a workflow is confusing, a form loses their work, or an error message gives them no way forward. This article explains the design process behind our [UI/UX design](/services/ui-ux-design) work and how it connects to engineering.'),
        h('start-with-flows', '1. Start With User Flows, Not Screens'),
        p('Begin by mapping the decisions a user must make, in order, including the unhappy paths: missing data, failed payments, expired sessions and partial completion. Screens come after the flow is sound. A flow map exposes questions that a polished mockup hides, such as who approves a request, what happens while approval is pending, and how a user recovers from a mistake.'),
        h('prototype-to-learn', '2. Prototype to Answer Questions'),
        p('A prototype should exist to answer a specific question. Can a new user complete onboarding without help? Does the pricing page make the next step obvious? Test the riskiest flows with representative users, watch where they hesitate, and change the design rather than explaining it harder. The same discipline applies when [planning a mobile app](/blog/mobile-app-planning-guide), where permissions and offline states need early testing.'),
        h('design-the-states', '3. Design Every State, Including the Empty Ones'),
        p('Production software spends much of its life in states that mockups often skip: loading, empty, error, offline, permission-denied and partially complete. Designing those states explicitly prevents engineers from improvising them under deadline pressure, and it is where trust is won or lost. Clear, specific copy matters here; an error should say what happened and what the user can do next.'),
        h('accessibility-by-default', '4. Treat Accessibility as a Requirement'),
        p('Contrast, focus order, keyboard operation, touch target size and meaningful labels are not enhancements to add at the end. They determine whether people can use the product at all. Building them into components from the start is cheaper than retrofitting, and it improves the experience for every user, including those on slow connections or small screens.'),
        h('design-systems', '5. Capture Decisions in a Design System'),
        p('As a product grows, repeated decisions should become reusable components with documented behaviour: buttons, form fields, tables, dialogs and feedback patterns. A design system keeps new features consistent and lets engineers build faster without guessing. It works best when it mirrors the component structure described in [modern web application architecture](/blog/modern-web-application-architecture), so design tokens and code stay in step.'),
        p('The goal is not decoration. It is a product whose behaviour is predictable, whose errors are recoverable, and whose interface quietly teaches people how to succeed. That is the standard good UI/UX work should be judged by.'),
      ],
    },
    {
      id: 'art-cloud-devops-growing-products',
      slug: 'cloud-devops-for-growing-products',
      title: 'Cloud and DevOps for Growing Products: CI/CD, Observability, Cost',
      excerpt:
        'The delivery pipeline, observability and cost controls a growing product needs before scale turns small operational gaps into incidents.',
      category: 'cloud-devops',
      tags: ['cloud', 'devops', 'ci-cd', 'observability'],
      coverImage: {
        src: '/assets/images/blog/cloud-devops-for-growing-products.svg',
        alt: 'Cloud and DevOps for Growing Products cover by ARRRY.',
        width: 1344,
        height: 756,
      },
      author,
      status: 'published',
      publishedAt: '2026-12-16T09:10:00Z',
      readingTimeMinutes: 5,
      featured: false,
      seo: {
        title: 'Cloud and DevOps for Growing Products: CI/CD, Observability, Cost',
        description:
          'Set up CI/CD, environments, observability, backups and cloud cost controls that keep a growing product reliable and affordable.',
      },
      content: [
        p('Most products do not need complex infrastructure. They need a delivery pipeline the team trusts, environments that behave like production, and enough observability to answer one question quickly: is it working, and if not, where did it break? This guide covers the foundations we set up in [cloud and DevOps](/services/cloud-devops) engagements.'),
        h('pipeline-first', '1. Make the Pipeline the Only Way to Production'),
        p('Every change should travel the same path: automated tests, type checks, a build, a preview or staging deployment, then production. When deployments are routine and reversible, teams ship smaller changes more often, which is safer than rare, large releases. Manual steps that only one person knows are a risk, however careful that person is.'),
        h('environments-and-secrets', '2. Keep Environments Honest and Secrets Managed'),
        p('Staging should resemble production in configuration and data shape, with secrets injected from a managed store rather than committed to a repository or shared in chat. Rotate credentials, scope them to the least privilege needed, and make sure a new team member can run the system locally from documented steps. These basics prevent a large share of avoidable incidents.'),
        h('observability', '3. Observe Before You Optimise'),
        p('Structured logs, error tracking, uptime checks and a small set of business-level metrics tell you whether users are succeeding. Alert on symptoms users feel, such as failed checkouts or rising error rates, rather than on every internal threshold. Good observability also supports the performance work described in [modern web application architecture](/blog/modern-web-application-architecture), because you can see which pages and queries actually matter.'),
        h('backups-and-recovery', '4. Prove Backups by Restoring Them'),
        p('A backup that has never been restored is a hope, not a plan. Schedule automated backups, test restores on a calendar, and document who does what during an incident. The same rehearsal mindset applies to rollbacks: if returning to the previous release is not a practised, boring operation, it will not work calmly at the moment it is needed.'),
        h('cost-control', '5. Control Cloud Cost With Visibility'),
        p('Tag resources by product and environment, review the largest cost lines monthly, and set budgets with alerts before surprises arrive. Right-size databases and compute based on measured use, and remove orphaned storage and idle environments. Cost control is mostly visibility plus a regular review habit, not exotic tooling.'),
        p('Reliable operations are a product feature. When the pipeline, observability and recovery story are sound, the team can spend its energy on users instead of firefighting, and growth becomes a capacity question rather than a crisis.'),
      ],
    },
    {
      id: 'art-business-automation-without-chaos',
      slug: 'business-automation-without-chaos',
      title: 'Business Automation Without Chaos: Choosing Workflows to Automate',
      excerpt:
        'How to choose automation candidates, keep humans in control of judgement calls, and make automated workflows observable and reversible.',
      category: 'automation',
      tags: ['automation', 'workflows', 'operations', 'integrations'],
      coverImage: {
        src: '/assets/images/blog/business-automation-without-chaos.svg',
        alt: 'Business Automation Without Chaos cover by ARRRY.',
        width: 1344,
        height: 756,
      },
      author,
      status: 'published',
      publishedAt: '2026-12-16T09:15:00Z',
      readingTimeMinutes: 5,
      featured: false,
      seo: {
        title: 'Business Automation Without Chaos: Choosing Workflows to Automate',
        description:
          'Choose automation candidates wisely, keep approvals where judgement matters, and build workflows that are observable, idempotent and reversible.',
      },
      content: [
        p('Automation promises to remove repetitive work, but automating a messy process simply produces mess at higher speed. The discipline is choosing the right workflows, keeping people in control where judgement matters, and making every automated step visible. That is the approach behind our [business automation](/services/business-automation) work.'),
        h('choose-candidates', '1. Choose Candidates by Frequency and Stability'),
        p('The best first candidates are frequent, rule-based and stable: copying data between systems, generating standard documents, sending reminders, reconciling records and routing requests. Rare, ambiguous or constantly changing processes are poor candidates, because the rules will be wrong as often as they are right. Start where the process is already understood and the cost of a mistake is recoverable.'),
        h('map-before-building', '2. Map the Process Before Building Anything'),
        p('Write down the trigger, the inputs, each decision, the exceptions and the owner of the outcome. Exceptions are where automation projects usually fail, so design for them explicitly: what happens with missing data, duplicate submissions or a downstream system being unavailable? The integration patterns in [API design and backend engineering](/blog/api-design-and-backend-engineering), such as idempotent writes, are what make retries safe.'),
        h('humans-in-control', '3. Keep Humans in Control of Judgement Calls'),
        p('Automate preparation, not accountability. Let the system gather information, draft the document and propose the action, while a person approves anything irreversible, financial or customer-facing. Approval steps with clear context are faster than manual work and safer than full automation, and they create an audit trail of who decided what.'),
        h('observable-and-reversible', '4. Make Every Run Observable and Reversible'),
        p('Each automated run should leave a record: what triggered it, what it changed, and how to undo it. Dashboards should show failures prominently rather than burying them in logs, and alerts should reach a named owner. The operational habits in [cloud and DevOps for growing products](/blog/cloud-devops-for-growing-products) apply here too, because an automation is production software, not a side script.'),
        h('measure-honestly', '5. Measure the Result Honestly'),
        p('Compare time saved against time spent handling exceptions and maintaining the workflow. If the exception queue eats the savings, narrow the automation or improve the upstream process. Reviewed honestly and expanded gradually, automation compounds: each reliable workflow frees attention for work that genuinely needs people.'),
      ],
    },
  ]);
