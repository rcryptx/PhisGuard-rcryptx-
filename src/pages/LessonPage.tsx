import { Link, useParams } from "react-router-dom";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { Breadcrumbs } from "@/components/learning/Breadcrumbs";
import { LessonNavigation } from "@/components/learning/LessonNavigation";
import { PageMetadata } from "@/components/seo/PageMetadata";
import { LessonCompletionControl } from "@/features/progress/LessonCompletionControl";
import { ProgressNotice } from "@/features/progress/ProgressNotice";
import { useProgress } from "@/features/progress/useProgress";
import {
  getLessonIndex,
  getRelatedLessons,
  lessons,
  lessonBySlug,
} from "@/features/learning/curriculum";
import { cn } from "@/lib/utils";

export function LessonPage() {
  const { slug = "" } = useParams();
  const lesson = lessonBySlug(slug);
  const { storageNotice } = useProgress();

  if (!lesson) {
    return (
      <>
        <PageMetadata
          title="Lesson not found"
          description="This learning lesson could not be found. Browse the PhisGuard cybersecurity learning curriculum."
          path={`/learn/${slug}`}
        />
        <section className="mx-auto max-w-2xl py-10">
          <Breadcrumbs
            items={[
              { label: "Learn", to: "/learn" },
              { label: "Lesson not found" },
            ]}
          />
          <h1 className="heading-2 mb-4">Lesson not found</h1>
          <p className="body mb-6">This lesson may have moved. Browse the curriculum to choose an available lesson.</p>
          <Link className="btn btn-secondary" to="/learn">
            Browse all lessons
          </Link>
        </section>
      </>
    );
  }

  const index = getLessonIndex(lesson.slug);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const relatedLessons = getRelatedLessons(lesson);

  return (
    <>
      <PageMetadata
        title={lesson.title}
        description={lesson.introduction}
        path={`/learn/${lesson.slug}`}
      />
      <article className="mx-auto max-w-4xl">
        <ProgressNotice message={storageNotice} />
        <Breadcrumbs
          items={[
            { label: "Learn", to: "/learn" },
            { label: lesson.category, to: "/learn" },
            { label: lesson.title },
          ]}
        />

        <header className="header-band">
          <p className="label">
            {lesson.category} &middot; Lesson {String(index + 1).padStart(2, "0")} of {lessons.length}
          </p>
          <h1 className="mt-4 heading-1">{lesson.title}</h1>
          <p className="mt-5 max-w-3xl body-lg">{lesson.introduction}</p>
        </header>

        <LessonCompletionControl lessonSlug={lesson.slug} />

        <section aria-labelledby="objectives-heading" className="card-elevated my-8 p-6">
          <h2 id="objectives-heading" className="heading-4">By the end of this lesson</h2>
          <ul className="mt-4 space-y-3">
            {lesson.objectives.map((objective) => (
              <li key={objective} className="flex gap-3 body">
                <span aria-hidden="true" className="flex-shrink-0 mt-2.5 h-1.5 w-1.5 rounded-full bg-accent-primary" />
                {objective}
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-10">
          {lesson.explanations.map((section) => (
            <section key={section.heading}>
              <h2 className="heading-3">{section.heading}</h2>
              <div className="mt-3 space-y-5 body">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.points && (
                <ul className="mt-5 list-disc space-y-2 pl-6 body">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="my-9 rounded-2xl border-l-4 border-accent-primary bg-accent-bg p-6">
          <h2 className="label text-accent-text">{lesson.example.label}</h2>
          <p className="mt-3 body">{lesson.example.text}</p>
        </aside>

        <div className="grid gap-8 border-t border-border-subtle pt-10 md:grid-cols-2">
          <section aria-labelledby="warning-signs-heading">
            <h2 id="warning-signs-heading" className="heading-4">Warning signs to check</h2>
            <ul className="mt-4 space-y-3 body-sm">
              {lesson.warningSigns.map((sign) => (
                <li key={sign} className="flex gap-3">
                  <span aria-hidden="true" className="flex-shrink-0 text-accent-primary">&bull;</span>
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="prevention-heading">
            <h2 id="prevention-heading" className="heading-4">Practical prevention</h2>
            <ul className="mt-4 space-y-3 body-sm">
              {lesson.prevention.map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span aria-hidden="true" className="flex-shrink-0 text-accent-primary">&bull;</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="takeaways-heading" className="card-elevated p-6">
          <h2 id="takeaways-heading" className="heading-4">Key takeaways</h2>
          <ul className="mt-4 space-y-3 body-sm">
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway} className="flex gap-3">
                <span aria-hidden="true" className="flex-shrink-0 text-accent-primary">✓</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </section>

        {relatedLessons.length > 0 && (
          <section aria-labelledby="related-heading" className="section border-t border-border-subtle pt-10">
            <h2 id="related-heading" className="heading-3">Continue exploring</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {relatedLessons.map((related) => (
                <li key={related.slug}>
                  <Link
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border border-border-default px-4 py-2 text-sm font-medium',
                      'text-text-secondary hover:bg-surface-hover hover:border-border-strong hover:text-brand-primary',
                      'transition-colors duration-200',
                      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                    )}
                    to={`/learn/${related.slug}`}
                  >
                    {related.title}
                    <ChevronRight aria-hidden="true" size={14} strokeWidth={2} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {lesson.references.length > 0 && (
          <section aria-labelledby="references-heading" className="section border-t border-border-subtle pt-10">
            <h2 id="references-heading" className="heading-4">Further reading</h2>
            <p className="mt-2 body-sm">External guidance from cybersecurity agencies:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 body-sm">
              {lesson.references.map((reference) => (
                <li key={reference.url}>
                  <a
                    className="link-underline"
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {reference.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <LessonNavigation previous={previous} next={next} />
      </article>
    </>
  );
}