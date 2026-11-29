import { Link } from "react-router-dom";
import { CheckCircle2, type LucideIcon } from "lucide-react";

import type { Lesson } from "@/features/learning/curriculum";
import { cn } from "@/lib/utils";

type LessonCardProps = {
  lesson: Lesson;
  number: number;
  completed?: boolean;
  icon?: LucideIcon;
};

export function LessonCard({
  lesson,
  number,
  completed = false,
  icon,
}: LessonCardProps) {
  return (
    <Link
      className={cn(
        'group flex h-full flex-col rounded-2xl border border-border-subtle bg-surface p-6 transition-all duration-200',
        'hover:-translate-y-1 hover:border-border-strong hover:shadow-lg',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
      )}
      to={`/learn/${lesson.slug}`}
    >
      <div className="flex-1">
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="label">Lesson {String(number).padStart(2, '0')}</span>
          {completed && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-text bg-accent-bg">
              <CheckCircle2 aria-hidden="true" size={10} strokeWidth={2} />
              Completed
            </span>
          )}
        </div>
        <h3 className="heading-4 group-hover:underline group-hover:underline-offset-4 transition-colors">
          {lesson.title}
        </h3>
        <p className="mt-3 body-sm text-text-tertiary">
          {lesson.description}
        </p>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <span className="badge">
          {lesson.category}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary group-hover:text-brand-primary transition-colors">
          Read lesson
          <span aria-hidden="true" className="group-hover:translate-x-1 transition-transform">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}