import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, ChevronRight, ExternalLink } from 'lucide-react';
import { RelatedResourcesSection } from '@/components/resources/RelatedResourcesSection';
import { getServiceBySlug } from '@/config/services';
import {
  getRelatedPublishedProjects,
  projectCategoryLabels,
  projectTypeLabels,
  type ProjectRecord,
} from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ProjectCard } from '@/components/work/ProjectCard';
import { ProjectGallery } from '@/components/work/ProjectGallery';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export interface ProjectDetailViewProps {
  project: ProjectRecord;
}

export function ProjectDetailView({ project }: ProjectDetailViewProps) {
  const related = getRelatedPublishedProjects(project.slug);
  const primaryServiceSlug = project.services[0];
  const contactHref = primaryServiceSlug
    ? `/contact?service=${primaryServiceSlug}`
    : '/contact';

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      {/* Hero */}
      <Section
        surface="soft"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
              <li>
                <Link
                  href="/"
                  className="text-[var(--color-slate)] hover:text-[var(--color-primary)]"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
              </li>
              <li>
                <Link
                  href="/work"
                  className="text-[var(--color-slate)] hover:text-[var(--color-primary)]"
                >
                  Work
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
              </li>
              <li aria-current="page" className="text-[var(--color-primary)]">
                {project.title}
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              {projectCategoryLabels[project.category]}
            </Badge>
            <Badge variant="neutral">
              {projectTypeLabels[project.projectType]}
            </Badge>
          </div>

          <h1 className="mt-4 max-w-3xl text-display-xl text-[var(--color-charcoal)]">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-body-lg text-[var(--color-slate)]">
            {project.description}
          </p>

          {/* Service Labels & Tech Tags */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {project.services.map((slug) => {
              const svc = getServiceBySlug(slug);
              if (!svc) return null;
              return (
                <Link
                  key={slug}
                  href={svc.route}
                  className="rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--color-primary-deep)] hover:bg-[var(--color-primary-light)]"
                >
                  {svc.shortName}
                </Link>
              );
            })}
          </div>

          {/* Optional External Links */}
          {(project.projectUrl || project.githubUrl) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
                >
                  <span>Visit Live Project</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-charcoal)] hover:border-[var(--color-primary)]"
                >
                  <span>View Repository</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {project.coverImage && (
            <div className="mt-8 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
              <Image
                src={project.coverImage.src}
                alt={project.coverImage.alt}
                width={project.coverImage.width}
                height={project.coverImage.height}
                priority
                className="w-full object-cover"
              />
            </div>
          )}
        </Container>
      </Section>

      {/* Overview, Problem & Solution */}
      <Section surface="white" spacing="lg">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div>
                <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                  Project Overview
                </p>
                <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
                  {project.subtitle}
                </h2>
                <p className="mt-3 text-body-md text-[var(--color-slate)]">
                  {project.overview.summary}
                </p>
                {project.overview.audience && (
                  <p className="mt-3 text-sm text-[var(--color-slate)]">
                    <strong className="font-medium text-[var(--color-charcoal)]">
                      Intended Audience:{' '}
                    </strong>
                    {project.overview.audience}
                  </p>
                )}
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-6">
                <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                  Problem &amp; Goal
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
                  {project.problem}
                </p>
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-6">
              <h3 className="text-heading-sm text-[var(--color-charcoal)]">
                What ARRRY Engineered
              </h3>
              <ul className="mt-5 space-y-3.5">
                {project.solution.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--color-charcoal)]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-[var(--color-border)] pt-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  Verified Technology Stack
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 font-mono text-xs text-[var(--color-charcoal)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Key Features */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Key Features
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Core capabilities delivered
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {project.features.map((feat, idx) => (
              <article
                key={feat.name}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6"
              >
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 text-lg font-medium text-[var(--color-charcoal)]">
                  {feat.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
                  {feat.description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* Optional Media Gallery */}
      {project.gallery && project.gallery.length > 0 && (
        <Section surface="white" spacing="lg">
          <Container>
            <h2 className="mb-8 text-display-md text-[var(--color-charcoal)]">
              Screenshots &amp; Media
            </h2>
            <ProjectGallery images={project.gallery} />
          </Container>
        </Section>
      )}

      {/* Optional Development Approach + Verified Outcomes */}
      <Section surface="white" spacing="lg">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {project.approach && project.approach.length > 0 && (
              <div className="lg:col-span-6">
                <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                  Development Approach
                </p>
                <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
                  Execution breakdown
                </h2>
                <ol className="mt-6 space-y-3">
                  {project.approach.map((step, idx) => (
                    <li
                      key={step.phase}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4"
                    >
                      <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                        0{idx + 1} · {step.phase}
                      </span>
                      <p className="mt-1 text-sm text-[var(--color-slate)]">
                        {step.responsibility}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className={project.approach?.length ? 'lg:col-span-6' : 'lg:col-span-12'}>
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                Verified Delivery
              </p>
              <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
                Factual outcomes
              </h2>
              <ul className="mt-6 space-y-3">
                {project.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-4 text-sm text-[var(--color-charcoal)]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      {/* Related Projects (when more than 1 published project exists) */}
      {related.length > 0 && (
        <Section surface="soft" spacing="lg" bordered>
          <Container>
            <h2 className="text-display-md text-[var(--color-charcoal)]">
              More Selected Work
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {related.map((item) => (
                <ProjectCard key={item.slug} project={item} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <RelatedResourcesSection
        contentType="project"
        slug={project.slug}
        heading="Technology and resources"
        subheading="Platforms and developer tools associated with this project."
      />

      {/* Contextual CTA */}
      <Section
        surface="charcoal-deep"
        spacing="lg"
        className="border-t border-[var(--color-border-dark)]"
      >
        <Container size="narrow" className="text-center">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary-on-dark)]">
            Start a Project
          </p>
          <h2 className="mt-3 text-display-md text-white">
            Have a Similar Idea?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-[var(--color-muted-on-dark)]">
            Share what you are planning to build and we will help shape the
            architecture, design, and engineering plan.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href={contactHref}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Discuss Your Project
            </ButtonLink>
            <ButtonLink
              href="/work"
              variant="outline"
              size="lg"
              className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
            >
              Back to All Work
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
