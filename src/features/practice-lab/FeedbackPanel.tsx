import type { DecisionEvaluation, PracticeScenario } from "./types";
import { cn } from "@/lib/utils";

export function FeedbackPanel({
  evaluation,
  scenario,
}: {
  evaluation: DecisionEvaluation;
  scenario: PracticeScenario;
}) {
  return (
    <section aria-labelledby="feedback-heading" aria-live="polite" className="mt-7 border-t border-border-subtle pt-6">
      <h3 id="feedback-heading" className={cn('heading-3', evaluation.isCorrect ? 'text-accent-primary' : 'text-error-600')}>
        {evaluation.isCorrect ? "That was a safer choice" : "Take another look"}
      </h3>
      <p className="mt-2 body-sm">
        {evaluation.isCorrect
          ? `You chose: ${evaluation.decision.label}`
          : `You chose: ${evaluation.decision.label} This choice could increase risk.`}
      </p>
      <dl className="mt-5 grid gap-5">
        <div>
          <dt className="font-semibold text-text-primary">What is happening</dt>
          <dd className="mt-1 body-sm">{scenario.explanation} The technique is {scenario.technique.toLowerCase()}</dd>
        </div>
        <div>
          <dt className="font-semibold text-text-primary">Warning signs to notice</dt>
          <dd>
            <ul className="mt-2 list-disc space-y-1 pl-5 body-sm">
              {scenario.warningSigns.map((sign) => <li key={sign}>{sign}</li>)}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-text-primary">If the risky action were taken</dt>
          <dd className="mt-1 body-sm">{scenario.possibleConsequence}</dd>
        </div>
        <div>
          <dt className="font-semibold text-text-primary">Safer next action</dt>
          <dd className="mt-1 body-sm">{scenario.recommendedResponse}</dd>
        </div>
        <div className="border-l-2 border-accent-border pl-4">
          <dt className="font-semibold text-text-primary">Key takeaway</dt>
          <dd className="mt-1 body-sm">{scenario.takeaway}</dd>
        </div>
      </dl>
    </section>
  );
}