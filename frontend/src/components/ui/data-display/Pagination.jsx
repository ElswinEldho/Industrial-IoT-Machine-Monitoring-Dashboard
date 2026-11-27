'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/buttons/Button';
import { Select } from '@/components/ui/inputs/Select';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function buildPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) items.push('ellipsis-start');
  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }
  if (end < totalPages - 1) items.push('ellipsis-end');
  items.push(totalPages);

  return items;
}

/**
 * Glassmorphism pagination footer with optional range summary and rows-per-page selector.
 */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  pageSize = 5,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageSizeChange,
  itemLabel = 'machine',
  className,
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const hasPrev = safePage > 1;
  const hasNext = safePage < safeTotalPages;
  const pageItems = buildPageItems(safePage, safeTotalPages);

  const showSummary = typeof totalItems === 'number';
  const startItem = showSummary && totalItems > 0 ? (safePage - 1) * pageSize + 1 : 0;
  const endItem = showSummary && totalItems > 0 ? Math.min(safePage * pageSize, totalItems) : 0;
  const pluralLabel = totalItems === 1 ? itemLabel : `${itemLabel}s`;

  const sizeSelectOptions = pageSizeOptions.map((size) => ({
    value: String(size),
    label: `${size} per page`,
  }));

  return (
    <div
      className={cn(
        'glass-card rounded-2xl px-4 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        {showSummary && (
          <p className="text-sm text-[#475569] tabular-nums" data-testid="pagination-summary">
            {totalItems > 0
              ? `Showing ${startItem}–${endItem} of ${totalItems} ${pluralLabel}`
              : `Showing 0 of 0 ${pluralLabel}`}
          </p>
        )}
        {onPageSizeChange && (
          <div className="w-36">
            <Select
              name="pageSize"
              value={String(pageSize)}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              options={sizeSelectOptions}
              aria-label="Rows per page"
            />
          </div>
        )}
      </div>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() => hasPrev && onPageChange(safePage - 1)}
          disabled={!hasPrev}
          leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
          aria-label="Previous page"
        >
          Previous
        </Button>

        <div className="flex flex-wrap items-center gap-1">
          {pageItems.map((item) => {
            if (typeof item === 'string') {
              return (
                <span key={item} className="px-1.5 text-sm text-[#64748B]" aria-hidden="true">
                  …
                </span>
              );
            }
            const isActive = item === safePage;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-[9px] px-2.5 text-[13px] transition-colors duration-150 tabular-nums',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2',
                  isActive
                    ? 'bg-[#2563EB] text-white border border-transparent font-semibold hover:bg-[#1D4ED8]'
                    : 'bg-white/75 backdrop-blur-sm text-[#1E293B] border border-[#CBD5E1] font-medium hover:bg-[#F1F5F9] hover:border-[#94A3B8]'
                )}
              >
                {item}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => hasNext && onPageChange(safePage + 1)}
          disabled={!hasNext}
          rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
          aria-label="Next page"
        >
          Next
        </Button>
      </nav>
    </div>
  );
}

export default Pagination;
