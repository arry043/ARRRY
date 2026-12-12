import type { Metadata } from 'next';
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
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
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
