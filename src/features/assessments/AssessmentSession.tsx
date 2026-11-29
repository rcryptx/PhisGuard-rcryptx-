import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { lessonBySlug } from "@/features/learning/curriculum";

import { scoreAssessment } from "./scoring";
import { QuestionView } from "./QuestionView";
import type {
  AnswerMap,
  AssessmentMode,
  AssessmentQuestion,
  AssessmentResult,
} from "./types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function AssessmentSession({
  mode,
  questions,
  attemptNumber,
  onComplete,
  onCancel,
}: {
  mode: AssessmentMode;
  questions: AssessmentQuestion[];
  attemptNumber: number;
  onComplete: (result: AssessmentResult) => void;
  onCancel: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);
  const submittedRef = useRef(false);
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((question) => Boolean(answers[question.id])).length;
  const unansweredCount = questions.length - answeredCount;
  const lesson = mode.kind === "topic" ? lessonBySlug(mode.lessonSlug) : null;

  if (!currentQuestion) {
    return (
      <section className="mx-auto max-w-3xl" aria-labelledby="empty-heading">
        <h1 id="empty-heading" className="heading-3">No questions available</h1>
        <p className="mt-3 body-sm">This assessment has no questions to present.</p>
        <Button variant="secondary" onClick={onCancel} className="mt-5">Return to assessments</Button>
      </section>
    );
  }

  function submit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onComplete(scoreAssessment(mode.id, mode.title, questions, answers, attemptNumber));
  }

  function requestSubmit() {
    if (unansweredCount > 0) {
      setConfirmUnanswered(true);
      return;
    }
    submit();
  }

  function chooseAnswer(optionId: string) {
    setAnswers((current) => ({ ...current, [currentQuestion.id]: optionId }));
    setConfirmUnanswered(false);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header className="header-band">
        <button type="button" onClick={onCancel} className="mb-4 inline-flex min-h-10 items-center gap-1 body-sm link-underline">
          <ChevronLeft aria-hidden="true" size={14} strokeWidth={2} />
          All assessments
        </button>
        <p className="label">Attempt {attemptNumber} &middot; {mode.kind === "full" ? "Full assessment" : "Topic assessment"}</p>
        <h1 className="mt-2 heading-2">{mode.title}</h1>
        {lesson && <p className="mt-2 body-sm">Topic: {lesson.title}</p>}
        <p className="mt-3 max-w-3xl body-sm">Select one answer for each question. Correct answers and explanations remain hidden until final submission. You may change responses and revisit questions before submitting.</p>
      </header>

      <section aria-label="Assessment progress" className="card-elevated mb-5 p-4">
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <p className="font-medium text-text-primary">Question {currentIndex + 1} of {questions.length}</p>
          <p className="text-text-tertiary">{answeredCount} of {questions.length} answered</p>
        </div>
        <progress aria-label="Question position" className="mt-3 h-2 w-full accent-brand-primary" max={questions.length} value={currentIndex + 1} />
        <nav aria-label="Question navigation" className="mt-4">
          <ol className="flex flex-wrap gap-2">
            {questions.map((question, index) => {
              const isAnswered = Boolean(answers[question.id]);
              return (
                <li key={question.id}>
                  <button
                    type="button"
                    aria-current={index === currentIndex ? "step" : undefined}
                    aria-label={`Question ${index + 1}, ${isAnswered ? "answered" : "unanswered"}`}
                    onClick={() => {
                      setCurrentIndex(index);
                      setConfirmUnanswered(false);
                    }}
                    className={cn(
                      'min-h-10 min-w-10 rounded-full border px-3 text-sm font-medium',
                      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                      index === currentIndex
                        ? 'border-brand-primary bg-brand-primary text-white'
                        : isAnswered
                          ? 'border-accent-primary bg-accent-bg text-accent-primary'
                          : 'border-border-default bg-surface text-text-secondary hover:border-border-strong',
                    )}
                  >
                    {index + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </section>

      <QuestionView
        question={currentQuestion}
        questionNumber={currentIndex + 1}
        totalQuestions={questions.length}
        selectedOptionId={answers[currentQuestion.id]}
        onSelect={(option) => chooseAnswer(option.id)}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" disabled={currentIndex === 0} onClick={() => { setCurrentIndex((index) => Math.max(0, index - 1)); setConfirmUnanswered(false); }}>
          <ChevronLeft aria-hidden="true" size={14} strokeWidth={2} />
          Previous question
        </Button>
        {currentIndex < questions.length - 1 ? (
          <Button variant="secondary" onClick={() => { setCurrentIndex((index) => Math.min(questions.length - 1, index + 1)); setConfirmUnanswered(false); }}>Next question <ChevronRight aria-hidden="true" size={14} strokeWidth={2} /></Button>
        ) : (
          <Button onClick={requestSubmit}>Submit assessment</Button>
        )}
      </div>

      {confirmUnanswered && (
        <section role="alertdialog" aria-labelledby="unanswered-confirmation-heading" aria-describedby="unanswered-confirmation-description" className="card mt-5 p-5 border-border-error bg-error-500/10">
          <h2 id="unanswered-confirmation-heading" className="heading-4">Submit with unanswered questions?</h2>
          <p id="unanswered-confirmation-description" className="mt-2 body-sm">{unansweredCount} {unansweredCount === 1 ? "question is" : "questions are"} unanswered and will not count as correct. You can return to the questions or submit now.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={submit}>Submit with unanswered questions</Button>
            <Button variant="secondary" onClick={() => setConfirmUnanswered(false)}>Return to questions</Button>
          </div>
        </section>
      )}
      <p className="mt-5 body-sm text-text-tertiary">Your answers stay in this browser session and are not saved after leaving this page.</p>
    </div>
  );
}