import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

type BreadcrumbItem = {
  label: string;
  to?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-tertiary">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li
            key={`${item.label}-${index}`}
            className="flex items-center gap-2"
          >
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.to ? (
              <Link
                className={cn(
                  'rounded-sm underline-offset-4 transition-colors',
                  'text-text-tertiary hover:text-text-primary hover:underline',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                )}
                to={item.to}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-text-primary">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}