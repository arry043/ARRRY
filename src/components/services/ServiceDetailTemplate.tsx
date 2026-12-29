import type { ServicePageData } from '@/content/services';
import { ServiceCapabilities } from '@/components/services/ServiceCapabilities';
import { ServiceCTA } from '@/components/services/ServiceCTA';
import { ServiceFAQ } from '@/components/services/ServiceFAQ';
import { ServiceHero } from '@/components/services/ServiceHero';
import { ServiceIntroduction } from '@/components/services/ServiceIntroduction';
import { ServiceProcess } from '@/components/services/ServiceProcess';
import { ServiceRelatedServices } from '@/components/services/ServiceRelatedServices';
import { ServiceRelatedWork } from '@/components/services/ServiceRelatedWork';
import { RelatedResourcesSection } from '@/components/resources/RelatedResourcesSection';
import { ServiceSubservices } from '@/components/services/ServiceSubservices';
import { ServiceTechnologies } from '@/components/services/ServiceTechnologies';
import { ServiceUseCases } from '@/components/services/ServiceUseCases';

export interface ServiceDetailTemplateProps {
  service: ServicePageData;
}

export function ServiceDetailTemplate({ service }: ServiceDetailTemplateProps) {
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <ServiceHero service={service} />
      <ServiceIntroduction service={service} />
      <ServiceSubservices service={service} />
      <ServiceCapabilities service={service} />
      <ServiceTechnologies service={service} />
      <ServiceUseCases service={service} />
      <ServiceRelatedWork service={service} />
      <ServiceProcess service={service} />
      <ServiceFAQ
        serviceShortName={service.shortName}
        items={service.faq}
      />
      <ServiceRelatedServices currentSlug={service.slug} />
      <RelatedResourcesSection
        contentType="service"
        slug={service.slug}
        heading="Recommended tools for this capability"
      />
      <ServiceCTA
        description={service.ctaDescription}
        primaryHref={`/contact?service=${service.slug}`}
      />
    </main>
  );
}
