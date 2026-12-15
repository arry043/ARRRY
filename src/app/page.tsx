import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { createPageMetadata } from '@/lib/metadata';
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
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    logo: new URL('/assets/brand/arrry-logo.png', siteConfig.url).toString(),
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
  };

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([organizationJsonLd, websiteJsonLd]),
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
