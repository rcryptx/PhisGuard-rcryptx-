import { lessons } from "@/features/learning/curriculum";

import { assessmentQuestions } from "./questions";
import type { AssessmentMode } from "./types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function AssessmentHome({ onStart }: { onStart: (mode: AssessmentMode) => void }) {
  const difficultyCounts = assessmentQuestions.reduce<Record<string, number>>(
    (counts, question) => {
      counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
      return counts;
    },
    {},
  );

  return (
    <div className="mx-auto max-w-5xl">
      <header className="header-band">
        <p className="label">Check your understanding</p>
        <h1 className="mt-3 heading-1">Assessments</h1>
        <p className="mt-4 max-w-3xl body-lg">Apply practical phishing-awareness and account-safety knowledge to original questions based on the Learning Centre curriculum.</p>
        <p className="mt-4 border-l-2 border-accent-border pl-4 body-sm text-accent-text">Results are calculated in this browser for this visit only. Passing is a learning checkpoint, not a certification or claim of expertise.</p>
      </header>

      <section aria-labelledby="full-assessment-heading">
        <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="label">All curriculum topics</p>
            <h2 id="full-assessment-heading" className="mt-2 heading-3">Full assessment</h2>
            <p className="mt-2 max-w-2xl body-sm">Work through all {assessmentQuestions.length} questions across {lessons.length} lessons. You can navigate and change answers until you submit.</p>
            <p className="mt-2 body-sm text-text-tertiary">Difficulty mix: {Object.entries(difficultyCounts).map(([difficulty, count]) => `${count} ${difficulty}`).join(" &middot; ")}</p>
          </div>
          <Button onClick={() => onStart({ kind: "full", id: "full", title: "Full assessment" })}>Start full assessment</Button>
        </div>
      </section>

      <section aria-labelledby="topic-assessments-heading" className="section border-t border-border-subtle pt-10">
        <div className="mb-4">
          <p className="label">Focused practice</p>
          <h2 id="topic-assessments-heading" className="mt-2 heading-3">Choose a topic</h2>
          <p className="mt-2 body-sm">Each topic assessment includes its own curriculum questions and lesson review link.</p>
        </div>
        <ul className="divide-y divide-border-subtle">
          {lessons.map((lesson) => {
            const count = assessmentQuestions.filter((question) => question.topicSlug === lesson.slug).length;
            return (
              <li key={lesson.slug} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-medium text-text-primary">{lesson.title}</h3>
                  <p className="mt-1 body-sm">{count} questions &middot; {lesson.category}</p>
                </div>
                <Button variant="secondary" onClick={() => onStart({ kind: "topic", id: lesson.slug, title: lesson.title, lessonSlug: lesson.slug })}>Start topic assessment<span className="sr-only">: {lesson.title}</span></Button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}