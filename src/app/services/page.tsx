import { createPageMetadata } from '@/lib/metadata';
import { createCollectionPageJsonLd } from '@/lib/structured-data';
import { ServiceCTA } from '@/components/services/ServiceCTA';
import { ServicesCatalogSection } from '@/components/services/ServicesCatalogSection';
import { ServicesChooserSection } from '@/components/services/ServicesChooserSection';
import { ServicesLifecycleSection } from '@/components/services/ServicesLifecycleSection';
import { ServicesOverviewHero } from '@/components/services/ServicesOverviewHero';
import { ServicesProcessPreview } from '@/components/services/ServicesProcessPreview';

export const metadata = createPageMetadata({
  title: 'AI, Web & Software Development Services',
  description:
    'Explore ARRRY services across AI & Machine Learning, Web, Mobile, Custom Software, UI/UX Design, Cloud & DevOps, Backend APIs, Automation, QA, and Support.',
  path: '/services',
});

export default function ServicesPage() {
  const jsonLd = createCollectionPageJsonLd({
    name: 'AI, Web & Software Development Services',
    description:
      'Explore ARRRY services across AI & Machine Learning, Web, Mobile, Custom Software, UI/UX Design, Cloud & DevOps, Backend APIs, Automation, QA, and Support.',
    path: '/services',
  });

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServicesOverviewHero />
      <ServicesCatalogSection />
      <ServicesLifecycleSection />
      <ServicesChooserSection />
      <ServicesProcessPreview />
      <ServiceCTA
        eyebrow="Start a Conversation"
        heading="Have an Idea? Let's Build It."
        description="Tell us what you are planning to build, automate, or modernize. We will help define the right technical scope."
        primaryLabel="Start Your Project"
        primaryHref="/contact"
        secondaryLabel="View Our Work"
        secondaryHref="/work"
      />
    </main>
  );
}
