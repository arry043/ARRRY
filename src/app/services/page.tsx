import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serviceCategories } from '@/config/services';
import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';
import { Grid } from '@/components/layout/Grid';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Services',
  description:
    'Explore ARRRY software development capabilities across AI & Machine Learning, Web, Mobile, Cloud, and custom engineering.',
  path: '/services',
});

export default function ServicesPage() {
  return (
    <PageScaffold
      sectionLabel="Services Architecture"
      title="Services"
      description="Ten core software engineering disciplines. Dedicated service pages and interactive demonstrations will be implemented in Phase 05 and Phase 06."
    >
      <Grid cols={3} gap="md">
        {serviceCategories.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            className="block rounded-[var(--radius-lg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <Card variant="interactive" className="h-full flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{service.title}</CardTitle>
                  {service.isCore && <Badge variant="primary">Core</Badge>}
                </div>
                <CardDescription className="mt-1.5">
                  {service.shortDescription}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)]">
                  /services/{service.slug} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </Grid>
    </PageScaffold>
  );
}
