import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  filterResources,
  getResourceLessonTitle,
  resourceCategories,
  resourceCatalog,
  validateResourceCatalog,
} from "./resourceData";
import type { LearningResource, ResourceCategory } from "./resourceData";

const fieldClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-primary dark:focus:ring-brand-primary/20";

const chipClass = (active: boolean) =>
  `min-h-10 rounded-full border px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:focus-visible:outline-brand-primary/50 ${
    active
      ? "border-brand-primary bg-brand-primary text-white dark:border-brand-primary-hover dark:bg-brand-primary-hover"
      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
  }`;

export function ResourcesDirectory({
  catalog = resourceCatalog,
}: {
  catalog?: unknown;
}) {
  const { resources, errors } = useMemo(
    () => validateResourceCatalog(catalog),
    [catalog],
  );
  const [category, setCategory] = useState<ResourceCategory | "All">("All");
  const [query, setQuery] = useState("");
  const visibleResources = filterResources(resources, category, query);

  return (
    <div>
      {errors.length > 0 && (
        <p
          className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
          role="status"
        >
          Some resource entries were omitted because their information was
          invalid.
        </p>
      )}

      <div className="grid gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label
            htmlFor="resource-search"
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Search resources
          </label>
          <input
            id="resource-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, source, or topic"
            className={fieldClassName}
          />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
          {visibleResources.length}{" "}
          {visibleResources.length === 1 ? "resource" : "resources"}
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2 py-5"
        role="group"
        aria-label="Filter resources by category"
      >
        {(["All", ...resourceCategories] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
            className={chipClass(category === option)}
          >
            {option}
          </button>
        ))}
      </div>

      {visibleResources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-7 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
            {resources.length === 0
              ? "No resources are available"
              : "No matching resources"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {resources.length === 0
              ? "The catalogue could not provide any valid entries."
              : "Try another search term or select a different category."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {visibleResources.map((resource) => (
            <li key={resource.id}>
              <ResourceRow resource={resource} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ResourceRow({ resource }: { resource: LearningResource }) {
  const internal = resource.kind === "PhisGuard lesson";
  return (
    <article className="py-5 sm:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {resource.category} · {resource.kind}
          </p>
          <h2 className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">
            {internal ? (
              <Link
                to={resource.url}
                className="underline decoration-slate-300 underline-offset-4 hover:decoration-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {resource.title}
              </Link>
            ) : (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-slate-300 underline-offset-4 hover:decoration-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {resource.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{resource.source}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {resource.description}
          </p>
          {resource.lessonSlugs.length > 0 && (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Related lessons:{" "}
              {resource.lessonSlugs.map((slug, index) => {
                const title = getResourceLessonTitle(slug);
                return title ? (
                  <span key={slug}>
                    {index > 0 ? ", " : ""}
                    <Link
                      to={`/learn/${slug}`}
                      className="underline decoration-slate-300 underline-offset-4 hover:decoration-brand-primary"
                    >
                      {title}
                    </Link>
                  </span>
                ) : null;
              })}
            </p>
          )}
        </div>
        <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
          {internal ? "On PhisGuard" : "External source"}
        </span>
      </div>
    </article>
  );
}
