import { Link } from "react-router-dom";

import { lessonBySlug } from "@/features/learning/curriculum";
import { calculateSessionSummary } from "./scenarioEngine";
import type { PracticeAttempt } from "./types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function SessionSummary({
  attempts,
  onRestart,
  onReview,
}: {
  attempts: PracticeAttempt[];
  onRestart: () => void;
  onReview: () => void;
}) {
  const summary = calculateSessionSummary(attempts);

  return (
    <section aria-labelledby="session-summary-heading" className="card-elevated p-6 sm:p-8">
      <p className="label">Session complete &middot; results for this visit only</p>
      <h2 id="session-summary-heading" className="mt-3 heading-2">Practice session summary</h2>
      <p className="mt-3 max-w-2xl body-sm">These results reflect decisions made in this session. They are not saved as permanent learning progress.</p>

      <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Scenarios attempted", summary.scenariosAttempted],
          ["Decisions made", summary.decisionsMade],
          ["Correct decisions", summary.correctDecisions],
          ["Incorrect decisions", summary.incorrectDecisions],
        ].map(([label, count]) => (
          <div key={label} className="border-t border-border-subtle pt-3">
            <dt className="label">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-text-primary">{count}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 body-sm">
        Session accuracy:{' '}
        <strong>
          {summary.accuracyPercentage === null
            ? "Not available"
            : `${summary.accuracyPercentage}%`}
        </strong>
        {summary.accuracyPercentage !== null && (
          <span>
            {' '}
            ({summary.correctDecisions} correct of {summary.decisionsMade} decisions)
          </span>
        )}
      </p>

      <section aria-labelledby="practice-recommendations-heading" className="mt-8 border-t border-border-subtle pt-6">
        <h3 id="practice-recommendations-heading" className="heading-4">Topics to revisit</h3>
        {summary.topicsToPractice.length === 0 ? (
          <p className="mt-2 body-sm">No incorrect decisions were recorded in this session. You can still revisit any topic to reinforce the safer responses.</p>
        ) : (
          <ul className="mt-3 space-y-4">
            {summary.topicsToPractice.map((topic) => {
              const lesson = lessonBySlug(topic.lessonSlug);
              return (
                <li key={topic.category} className="border-l-2 border-accent-border pl-4">
                  <h4 className="font-semibold text-text-primary">{topic.category}</h4>
                  <p className="mt-1 body-sm">{topic.recommendation}</p>
                  {lesson && (
                    <Link to={`/learn/${lesson.slug}`} className="mt-2 inline-flex body-sm font-medium link-underline">
                      Revisit: {lesson.title}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onReview}>Review scenarios</Button>
        <Button onClick={onRestart}>Restart session</Button>
      </div>
    </section>
  );
}