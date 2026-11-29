import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Lesson } from "@/features/learning/curriculum";
import { cn } from "@/lib/utils";

type LessonNavigationProps = {
  previous?: Lesson;
  next?: Lesson;
};

export function LessonNavigation({ previous, next }: LessonNavigationProps) {
  const navLinkClass = cn(
    'group flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-5 transition-all duration-200',
    'hover:border-border-strong hover:bg-surface-hover hover:shadow-md',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
  );

  return (
    <nav
      aria-label="Lesson navigation"
      className="divide-y divide-border-subtle sm:grid sm:grid-cols-2 sm:divide-y-0 sm:divide-x"
    >
      <Link
        className={cn(navLinkClass, 'justify-start')}
        to={previous ? `/learn/${previous.slug}` : '/learn'}
      >
        <ChevronLeft
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="flex-shrink-0 text-text-tertiary group-hover:text-brand-primary transition-colors"
        />
        <div className="text-left">
          <span className="label text-text-tertiary group-hover:text-text-secondary transition-colors">
            Previous lesson
          </span>
          <span className="mt-1 block font-medium text-text-primary group-hover:text-brand-primary transition-colors">
            {previous?.title ?? 'Back to curriculum'}
          </span>
        </div>
      </Link>
      <Link
        className={cn(navLinkClass, 'justify-end flex-row-reverse')}
        to={next ? `/learn/${next.slug}` : '/learn'}
      >
        <div className="text-right">
          <span className="label text-text-tertiary group-hover:text-text-secondary transition-colors">
            Next lesson
          </span>
          <span className="mt-1 block font-medium text-text-primary group-hover:text-brand-primary transition-colors">
            {next?.title ?? 'Course complete'}
          </span>
        </div>
        <ChevronRight
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="flex-shrink-0 text-text-tertiary group-hover:text-brand-primary transition-colors"
        />
      </Link>
    </nav>
  );
}