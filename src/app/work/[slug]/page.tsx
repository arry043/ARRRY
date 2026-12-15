import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
} from '@/content/projects';
import { createPageMetadata } from '@/lib/metadata';
import {
  createBreadcrumbListJsonLd,
  createCreativeWorkJsonLd,
} from '@/lib/structured-data';
import { ProjectDetailView } from '@/components/work/ProjectDetailView';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);
  if (!project) return {};

  return createPageMetadata({
    title: project.seo.title,
    description: project.seo.description,
    path: `/work/${project.slug}`,
  });
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const creativeWorkJsonLd = createCreativeWorkJsonLd(project);
  const breadcrumbJsonLd = createBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Work', path: '/work' },
    { name: project.title, path: `/work/${project.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([creativeWorkJsonLd, breadcrumbJsonLd]),
        }}
      />
      <ProjectDetailView project={project} />
    </>
  );
}
