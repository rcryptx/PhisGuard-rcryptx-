import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FlaskConical, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

import { appName, appTagline, heroCTA } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
  link: string;
  linkLabel: string;
};

const features: Feature[] = [
  {
    icon: BookOpen,
    title: "Structured curriculum",
    description:
      "Progress through bite-sized lessons covering phishing anatomy, social engineering tactics, URL inspection, safe habits, and reporting.",
    link: "/learn",
    linkLabel: "Start learning",
  },
  {
    icon: FlaskConical,
    title: "Hands-on practice lab",
    description:
      "Apply what you've learned in realistic simulations. Inspect emails, analyse URLs, and build muscle memory in a safe environment.",
    link: "/practice",
    linkLabel: "Open practice lab",
  },
  {
    icon: ShieldCheck,
    title: "Assessments & progress",
    description:
      "Check your understanding with topic-focused and full assessments. Track completion, review explanations, and identify gaps.",
    link: "/assessments",
    linkLabel: "Take an assessment",
  },
];

export function HomePage() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="w-full text-center py-16 sm:py-24 lg:py-32"
      >
        <div className="mx-auto max-w-4xl px-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-brand-bg px-4 py-1.5 text-sm font-medium text-brand-text mb-6">
            <Sparkles aria-hidden="true" size={14} strokeWidth={2} />
            {appTagline}
          </span>

          <h1
            id="hero-heading"
            className="heading-1 text-text-primary mb-6"
          >
            Learn to spot phishing.{' '}
            <span className="text-brand-primary">Protect what matters.</span>
          </h1>

          <p className="body-lg text-text-secondary mb-10 max-w-2xl mx-auto">
            Build practical cyber awareness skills through interactive lessons,
            hands-on simulations, and progress tracking — all free, private, and
            browser-based.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link to="/learn" className="flex items-center gap-2">
                {heroCTA.label}
                <ArrowRight aria-hidden="true" size={18} strokeWidth={2} />
              </Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link to="/practice" className="flex items-center gap-2">
                Try the practice lab
              </Link>
            </Button>
          </div>

          <p className="mt-8 text-sm text-text-tertiary">
            No account required · Runs entirely in your browser · Open source
          </p>
        </div>
      </section>

      {/* Trust indicators */}
      <div className="w-full border-y border-border-subtle py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-medium text-text-tertiary">
            <span className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" size={16} strokeWidth={1.75} />
              Privacy-first
            </span>
            <span className="flex items-center gap-2">
              <Sparkles aria-hidden="true" size={16} strokeWidth={1.75} />
              No tracking
            </span>
            <span className="flex items-center gap-2">
              <BookOpen aria-hidden="true" size={16} strokeWidth={1.75} />
              Open curriculum
            </span>
            <span className="flex items-center gap-2">
              <FlaskConical aria-hidden="true" size={16} strokeWidth={1.75} />
              Interactive practice
            </span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section aria-labelledby="features-heading" className="w-full py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <header className="text-center mb-16">
            <span className="label">What you'll find</span>
            <h2 id="features-heading" className="mt-3 heading-2">
              Three ways to build your skills
            </h2>
          </header>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <article
                key={feature.link}
                className="group card-elevated p-6 transition-all duration-200 hover:shadow-xl hover:-translate-y-1"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-bg text-brand-primary mb-5 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  <feature.icon aria-hidden="true" size={24} strokeWidth={1.75} />
                </div>
                <h3 className="heading-4 mb-3">{feature.title}</h3>
                <p className="body text-text-secondary mb-5">{feature.description}</p>
                <Link
                  className={cn(
                    'inline-flex items-center gap-1 text-sm font-medium transition-colors',
                    'text-brand-primary hover:text-brand-primary-hover',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                  )}
                  to={feature.link}
                >
                  {feature.linkLabel}
                  <ArrowRight aria-hidden="true" size={14} strokeWidth={2} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section aria-labelledby="cta-heading" className="w-full py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 id="cta-heading" className="heading-2 mb-4">
            Ready to level up your cyber awareness?
          </h2>
          <p className="body-lg text-text-secondary mb-8">
            Start with Lesson 1 or jump straight into a practice simulation.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link to="/learn" className="flex items-center gap-2">
                Start Lesson 1
                <ArrowRight aria-hidden="true" size={18} strokeWidth={2} />
              </Link>
            </Button>
            <Button variant="outline-accent" size="lg" asChild>
              <Link to="/practice">Try a simulation</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}