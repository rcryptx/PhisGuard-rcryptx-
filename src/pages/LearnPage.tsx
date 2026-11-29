import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { LessonCard } from "@/components/learning/LessonCard";
import { PageMetadata } from "@/components/seo/PageMetadata";
import { lessonCategories, lessons } from "@/features/learning/curriculum";
import { ProgressNotice } from "@/features/progress/ProgressNotice";
import { useProgress } from "@/features/progress/useProgress";

export function LearnPage() {
  const [query, setQuery] = useState("");
  const { completedLessons, storageNotice, isLessonCompleted } = useProgress();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredLessons = useMemo(
    () =>
      lessons.filter((lesson) =>
        `${lesson.title} ${lesson.category} ${lesson.introduction}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  return (
    <>
      <PageMetadata
        title="Learning centre"
        description="Build practical phishing-awareness skills with beginner-friendly lessons on suspicious messages, account security, safe browsing, and reporting."
        path="/learn"
      />
      <div className="mx-auto max-w-6xl">
        <ProgressNotice message={storageNotice} />
        <header className="header-band">
          <p className="label">The learning centre</p>
          <h1 className="mt-4 heading-2">Learn to spot the signal.</h1>
          <p className="mt-5 max-w-2xl body-lg">A practical, beginner-friendly curriculum for recognizing phishing, protecting accounts, and responding with confidence. Choose a lesson and learn at your own pace.</p>
          <div className="mt-7 flex flex-wrap gap-2" aria-label="Curriculum overview">
            <span className="badge">{lessons.length} lessons</span>
            <span className="badge">{lessonCategories.length} topic areas</span>
            <span className="badge">Beginner friendly</span>
            <span className="badge-brand">{completedLessons.length} of {lessons.length} completed</span>
          </div>
        </header>

        <section aria-labelledby="curriculum-heading" className="section">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 id="curriculum-heading" className="heading-3">Explore the curriculum</h2>
              <p className="mt-2 body-sm">Search by topic or browse lessons in any order.</p>
            </div>
            <div className="w-full sm:max-w-sm">
              <label htmlFor="lesson-search" className="label-input">Search lessons</label>
              <div className="relative">
                <Search aria-hidden="true" size={17} strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="lesson-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try &ldquo;email&rdquo; or &ldquo;password&rdquo;"
                  className="input pl-10"
                />
              </div>
            </div>
          </div>
        </section>

        {filteredLessons.length === 0 ? (
          <div className="card p-8 text-center" role="status">
            <Search className="mx-auto h-10 w-10 text-text-muted mb-4" aria-hidden="true" strokeWidth={1.5} />
            <p className="body text-text-secondary">No lessons match &ldquo;{query}&rdquo;. Try a different topic.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {lessonCategories.map((category) => {
              const categoryLessons = filteredLessons.filter(
                (lesson) => lesson.category === category.name,
              );
              if (!categoryLessons.length) return null;

              return (
                <section
                  key={category.name}
                  aria-labelledby={`category-${category.name.toLowerCase()}`}
                >
                  <div className="mb-6">
                    <h2 id={`category-${category.name.toLowerCase()}`} className="heading-4">
                      {category.name}
                    </h2>
                    <p className="mt-2 body-sm">{category.description}</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {categoryLessons.map((lesson) => (
                      <LessonCard
                        key={lesson.slug}
                        lesson={lesson}
                        number={lessons.indexOf(lesson) + 1}
                        completed={isLessonCompleted(lesson.slug)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}