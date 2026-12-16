import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/metadata';
import {
  createOrganizationJsonLd,
  createWebSiteJsonLd,
} from '@/lib/structured-data';
import {
  DevelopmentProcess,
  FeaturedWork,
  FinalCTA,
  HomeFAQ,
  HomeHero,
  InteractiveServiceShowcase,
  ServicesOverview,
  TechnologyCapabilities,
  TrustIndicators,
  WhyArrry,
} from '@/components/home';

export const metadata: Metadata = createPageMetadata({
  title: 'ARRRY | AI & Software Development Company',
  absoluteTitle: true,
  description:
    'ARRRY is an AI and software development studio building custom web applications, mobile apps, LLM/RAG workflows, and scalable software from idea to production.',
  path: '/',
});

export default function HomePage() {
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            createOrganizationJsonLd(),
            createWebSiteJsonLd(),
          ]),
        }}
      />
      <HomeHero />
      <TrustIndicators />
      <ServicesOverview />
      <InteractiveServiceShowcase />
      <FeaturedWork />
      <WhyArrry />
      <TechnologyCapabilities />
      <DevelopmentProcess />
      <HomeFAQ />
      <FinalCTA />
    </main>
  );
}
