'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type {
  BlogArticle,
  BlogCategoryDefinition,
  BlogTagId,
} from '@/lib/content/blog-schema';
import { filterPublishedArticles } from '@/lib/content/blog-queries';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatePanel } from '@/components/ui/StatePanel';
import { BlogArticleCard } from './BlogArticleCard';

export interface BlogListingClientProps {
  articles: readonly BlogArticle[];
  featuredArticle?: BlogArticle;
  categories: readonly BlogCategoryDefinition[];
  tags: readonly { id: BlogTagId; label: string }[];
}

const PAGE_SIZE = 6;

export function BlogListingClient({
  articles,
  featuredArticle,
  categories,
  tags,
}: BlogListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const isFiltered =
    selectedCategory !== 'all' ||
    selectedTag !== 'all' ||
    searchQuery.trim().length > 0;

  const filteredArticles = useMemo(
    () =>
      filterPublishedArticles(
        {
          category: selectedCategory,
          tag: selectedTag,
          query: searchQuery,
        },
        articles,
      ),
    [articles, selectedCategory, selectedTag, searchQuery],
  );

  const listArticles = useMemo(() => {
    if (!isFiltered && featuredArticle) {
      return filteredArticles.filter(
        (article) => article.slug !== featuredArticle.slug,
      );
    }
    return filteredArticles;
  }, [filteredArticles, featuredArticle, isFiltered]);

  const visibleArticles = listArticles.slice(0, visibleCount);
  const hasMore = visibleCount < listArticles.length;

  function resetFilters() {
    setSelectedCategory('all');
    setSelectedTag('all');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
  }

  if (articles.length === 0) {
    return (
      <StatePanel
        variant="empty"
        title="No published articles yet"
        description="ARRRY publishes practical articles on software engineering, AI systems, and web architecture once they pass editorial review."
      />
    );
  }

  return (
    <div className="space-y-10">
      {/* Featured Article Spotlight */}
      {!isFiltered && featuredArticle && (
        <div>
          <BlogArticleCard article={featuredArticle} featured />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Pills */}
          <div
            role="group"
            aria-label="Filter articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => {
                setSelectedCategory('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`min-h-[36px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:border-[var(--color-primary)] hover:text-[var(--color-charcoal)]'
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`min-h-[36px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:border-[var(--color-primary)] hover:text-[var(--color-charcoal)]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <Input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search articles..."
              className="pl-9 pr-9"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-muted)] hover:text-[var(--color-charcoal)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Tag Filter Row */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3">
            <span className="text-xs font-medium text-[var(--color-muted)]">
              Topics:
            </span>
            <button
              type="button"
              aria-pressed={selectedTag === 'all'}
              onClick={() => {
                setSelectedTag('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-[var(--radius-xs)] px-2 py-1 text-xs transition-colors ${
                selectedTag === 'all'
                  ? 'bg-[var(--color-primary-light)] font-medium text-[var(--color-primary-deep)]'
                  : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]'
              }`}
            >
              All
            </button>
            {tags.map((tag) => {
              const active = selectedTag === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedTag(active ? 'all' : tag.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`rounded-[var(--radius-xs)] px-2 py-1 text-xs transition-colors ${
                    active
                      ? 'bg-[var(--color-primary-light)] font-medium text-[var(--color-primary-deep)]'
                      : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]'
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div
        aria-live="polite"
        className="flex items-center justify-between text-sm text-[var(--color-slate)]"
      >
        <span>
          Showing {filteredArticles.length}{' '}
          {filteredArticles.length === 1 ? 'article' : 'articles'}
          {isFiltered ? ' matching your filters' : ''}
        </span>
        {isFiltered && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Article Grid or Empty State */}
      {filteredArticles.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No matching articles"
          description="Try clearing your search query or selecting a different category or topic."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleArticles.map((article) => (
              <BlogArticleCard key={article.id} article={article} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Load More Articles
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
