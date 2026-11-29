import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { FeedbackPanel } from "./FeedbackPanel";
import { SessionSummary } from "./SessionSummary";
import {
  calculateSessionSummary,
  evaluateDecision,
  isSessionComplete,
} from "./scenarioEngine";
import { practiceScenarios } from "./scenarios";
import type {
  DecisionEvaluation,
  PracticeAttempt,
  PracticeScenario,
} from "./types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

function ScenarioSelector({
  attempts,
  onSelect,
  onShowSummary,
  onRestart,
}: {
  attempts: PracticeAttempt[];
  onSelect: (scenario: PracticeScenario) => void;
  onShowSummary: () => void;
  onRestart: () => void;
}) {
  const attemptedIds = new Set(attempts.map((attempt) => attempt.scenarioId));
  const complete = isSessionComplete(attempts);
  const scenariosAttempted = attemptedIds.size;

  return (
    <section aria-labelledby="scenario-selection-heading">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 id="scenario-selection-heading" className="heading-3">Choose a scenario</h2>
          <p className="mt-2 body-sm">Play each scenario to unlock a summary. You can revisit scenarios and make new decisions; every submitted decision counts as a separate session attempt.</p>
        </div>
        <p className="shrink-0 body-sm font-medium text-text-secondary">
          {scenariosAttempted} of {practiceScenarios.length} scenarios tried
          <span className="sr-only">; {attempts.length} decisions submitted in this session</span>
        </p>
      </div>

      <ol className="mt-2 divide-y divide-border-subtle">
        {practiceScenarios.map((scenario, index) => {
          const scenarioAttempts = attempts.filter(
            (attempt) => attempt.scenarioId === scenario.id,
          ).length;

          return (
            <li key={scenario.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="label">Scenario {index + 1} &middot; {scenario.category} &middot; {scenario.difficulty}</p>
                <h3 className="mt-1 heading-4">{scenario.title}</h3>
                <p className="mt-1 body-sm">{scenarioAttempts > 0 ? `Played ${scenarioAttempts} ${scenarioAttempts === 1 ? "time" : "times"}` : "Not played"}</p>
              </div>
              <Button variant="secondary" onClick={() => onSelect(scenario)}>
                {scenarioAttempts > 0 ? "Practice again" : "Start scenario"}
                <span className="sr-only">: {scenario.title}</span>
              </Button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap gap-3 border-t border-border-subtle pt-5">
        {complete && (
          <Button onClick={onShowSummary}>View session summary</Button>
        )}
        {attempts.length > 0 && (
          <Button variant="secondary" onClick={onRestart}>Restart session</Button>
        )}
      </div>
    </section>
  );
}

function ScenarioView({
  scenario,
  scenarioNumber,
  attempts,
  selectedDecisionId,
  evaluation,
  onSelectDecision,
  onSubmit,
  onNext,
  onReplay,
  onBack,
  canShowSummary,
  onShowSummary,
}: {
  scenario: PracticeScenario;
  scenarioNumber: number;
  attempts: PracticeAttempt[];
  selectedDecisionId: string | null;
  evaluation: DecisionEvaluation | null;
  onSelectDecision: (decisionId: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onNext: () => void;
  onReplay: () => void;
  onBack: () => void;
  canShowSummary: boolean;
  onShowSummary: () => void;
}) {
  return (
    <section aria-labelledby="scenario-heading">
      <button type="button" onClick={onBack} className="mb-5 inline-flex min-h-10 items-center gap-1 body-sm link-underline">
        <ChevronLeft aria-hidden="true" size={14} strokeWidth={2} />
        All scenarios
      </button>
      <div className="card-elevated p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-5">
          <p className="label">Scenario {scenarioNumber} of {practiceScenarios.length} &middot; {scenario.category}</p>
          <span className="badge">{scenario.difficulty}</span>
        </div>

        <h2 id="scenario-heading" className="mt-5 heading-2">{scenario.title}</h2>
        <dl className="mt-5 grid gap-3 border-y border-border-subtle py-4 text-sm sm:grid-cols-[6rem_1fr]">
          <dt className="font-medium text-text-tertiary">From</dt>
          <dd className="body">{scenario.sender}</dd>
          <dt className="font-medium text-text-tertiary">Channel</dt>
          <dd className="body">{scenario.channel}</dd>
        </dl>

        <article className="mt-5 card bg-accent-bg p-5">
          <p className="label text-accent-text">Simulated message &middot; not sent to or from a real person</p>
          <p className="mt-3 whitespace-pre-line body">{scenario.scenarioText}</p>
        </article>

        <form className="mt-7" onSubmit={onSubmit}>
          <fieldset disabled={evaluation !== null}>
            <legend className="heading-4">What would you do?</legend>
            <p className="mt-1 body-sm">Choose the response you would take, then submit it to see the explanation.</p>
            <div className="mt-4 space-y-3">
              {scenario.decisions.map((decision) => (
                <label key={decision.id} className={cn(
                  'flex cursor-pointer gap-3 rounded-xl border p-4 body transition-colors',
                  'border-border-subtle bg-surface text-text-primary',
                  'hover:border-border-strong hover:bg-surface-hover',
                  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-border-focus',
                  'has-[:checked]:border-brand-primary has-[:checked]:bg-brand-bg',
                )}>
                  <input
                    type="radio"
                    name={`decision-${scenario.id}`}
                    value={decision.id}
                    checked={selectedDecisionId === decision.id}
                    onChange={() => onSelectDecision(decision.id)}
                    className="mt-1 size-4 shrink-0 accent-brand-primary"
                  />
                  <span>{decision.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {!evaluation && (
            <Button type="submit" disabled={!selectedDecisionId} className="mt-5">Submit decision</Button>
          )}
        </form>

        {evaluation && (
          <>
            <FeedbackPanel evaluation={evaluation} scenario={scenario} />
            <div className="mt-7 flex flex-wrap gap-3 border-t border-border-subtle pt-5">
              <Button onClick={onNext}>
                <ChevronRight aria-hidden="true" size={14} strokeWidth={2} />
                Next scenario
              </Button>
              <Button variant="secondary" onClick={onReplay}>Replay scenario</Button>
              {canShowSummary && (
                <Button variant="secondary" onClick={onShowSummary}>View session summary</Button>
              )}
            </div>
            <p className="sr-only" role="status">
              {attempts.length} {attempts.length === 1 ? "decision" : "decisions"} submitted in this session.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export function PracticeLab() {
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<DecisionEvaluation | null>(null);
  const [attempts, setAttempts] = useState<PracticeAttempt[]>([]);
  const [showSummary, setShowSummary] = useState(false);

  const activeScenario = practiceScenarios.find(
    (scenario) => scenario.id === activeScenarioId,
  );
  const complete = isSessionComplete(attempts);

  function startScenario(scenario: PracticeScenario) {
    setActiveScenarioId(scenario.id);
    setSelectedDecisionId(null);
    setEvaluation(null);
    setShowSummary(false);
  }

  function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeScenario || !selectedDecisionId || evaluation) return;

    const result = evaluateDecision(activeScenario, selectedDecisionId);
    if (!result) return;

    setEvaluation(result);
    setAttempts((current) => [
      ...current,
      {
        scenarioId: activeScenario.id,
        decisionId: result.decision.id,
        isCorrect: result.isCorrect,
      },
    ]);
  }

  function goToNextScenario() {
    if (!activeScenario) return;
    const currentIndex = practiceScenarios.findIndex(
      (scenario) => scenario.id === activeScenario.id,
    );
    const nextScenario = practiceScenarios[(currentIndex + 1) % practiceScenarios.length];
    if (nextScenario) startScenario(nextScenario);
  }

  function restartSession() {
    setActiveScenarioId(null);
    setSelectedDecisionId(null);
    setEvaluation(null);
    setAttempts([]);
    setShowSummary(false);
  }

  function showSessionSummary() {
    if (isSessionComplete(attempts)) {
      setActiveScenarioId(null);
      setShowSummary(true);
    }
  }

  const attemptedCount = calculateSessionSummary(attempts).scenariosAttempted;
  const activeScenarioNumber = activeScenario
    ? practiceScenarios.findIndex((scenario) => scenario.id === activeScenario.id) + 1
    : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <header className="header-band">
        <p className="label">Learn by making the call</p>
        <h1 className="mt-3 heading-1">Practice Lab</h1>
        <p className="mt-4 max-w-3xl body-lg">Work through simulated messages and everyday situations. Choose what you would do, then learn from clear feedback about the signals and a safer response.</p>
        <p className="mt-4 border-l-2 border-accent-border pl-4 body-sm text-accent-text">
          Every scenario is fictional and for learning only. No messages are sent, links are not opened, and no credentials or personal information are collected. Do not use scenarios to test real people.
        </p>
      </header>

      {showSummary ? (
        <SessionSummary attempts={attempts} onRestart={restartSession} onReview={() => setShowSummary(false)} />
      ) : activeScenario ? (
        <ScenarioView
          scenario={activeScenario}
          scenarioNumber={activeScenarioNumber}
          attempts={attempts}
          selectedDecisionId={selectedDecisionId}
          evaluation={evaluation}
          onSelectDecision={setSelectedDecisionId}
          onSubmit={submitDecision}
          onNext={goToNextScenario}
          onReplay={() => {
            setSelectedDecisionId(null);
            setEvaluation(null);
          }}
          onBack={() => {
            setActiveScenarioId(null);
            setSelectedDecisionId(null);
            setEvaluation(null);
          }}
          canShowSummary={complete}
          onShowSummary={showSessionSummary}
        />
      ) : (
        <ScenarioSelector attempts={attempts} onSelect={startScenario} onShowSummary={showSessionSummary} onRestart={restartSession} />
      )}

      <p className="mt-7 body-sm text-text-tertiary">Session only &middot; {attemptedCount} of {practiceScenarios.length} distinct scenarios attempted &middot; decisions are not saved after leaving this page.</p>
    </div>
  );
}