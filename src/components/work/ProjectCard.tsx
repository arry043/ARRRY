import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Layers } from 'lucide-react';
import {
  projectCategoryLabels,
  projectTypeLabels,
  type ProjectRecord,
} from '@/content/projects';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export interface ProjectCardProps {
  project: ProjectRecord;
  featured?: boolean;
  className?: string;
}

export function ProjectCard({
  project,
  featured = false,
  className,
}: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-[var(--duration-standard)] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2',
        featured && 'lg:grid lg:grid-cols-12',
        className,
      )}
    >
      {/* Visual / Thumbnail Area */}
      <div
        className={cn(
          'relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-charcoal-deep)]',
          featured && 'lg:col-span-5 lg:aspect-auto lg:h-full lg:border-b-0 lg:border-r',
        )}
      >
        {project.coverImage ? (
          <Image
            src={project.coverImage.src}
            alt={project.coverImage.alt}
            width={project.coverImage.width}
            height={project.coverImage.height}
            className="h-full w-full object-cover transition-transform duration-[var(--duration-slow)] ease-[var(--ease-standard)] group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-6 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-[var(--color-primary-on-dark)]">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--color-primary-on-dark)]">
                {projectTypeLabels[project.projectType]}
              </span>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted-on-dark)]">
                {projectCategoryLabels[project.category]}
              </p>
              <p className="mt-1.5 text-lg font-medium text-white">
                {project.title}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted-on-dark)]">
                {project.technologies.slice(0, 4).join(' · ')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div
        className={cn(
          'flex flex-1 flex-col justify-between p-6',
          featured && 'lg:col-span-7 lg:p-8',
        )}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              {projectCategoryLabels[project.category]}
            </Badge>
            <Badge variant="neutral">
              {projectTypeLabels[project.projectType]}
            </Badge>
          </div>

          <h2 className="mt-4 text-heading-sm text-[var(--color-charcoal)] transition-colors group-hover:text-[var(--color-primary)]">
            {project.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
            {project.description}
          </p>

          {project.outcomeSummary && (
            <p className="mt-4 rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--color-primary-deep)]">
              {project.outcomeSummary}
            </p>
          )}

          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-charcoal)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center gap-1.5 border-t border-[var(--color-border)] pt-4 text-sm font-medium text-[var(--color-primary)]">
          <span>View Case Study</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
