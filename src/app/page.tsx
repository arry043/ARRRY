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
  title: 'Your Idea, Our Code',
  description:
    'ARRRY is a software development studio that designs, builds, and scales websites, mobile applications, AI-powered solutions, and custom software.',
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
