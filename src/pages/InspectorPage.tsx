import { PageMetadata } from "@/components/seo/PageMetadata";
import { InspectorForm } from "@/features/url-inspector/InspectorForm";

export function InspectorPage() {
  return (
    <>
      <PageMetadata
        title="URL Inspector"
        description="Analyze URL structure locally with explainable indicators. PhisGuard never visits submitted URLs or checks live reputation."
        path="/inspector"
      />
      <div className="mx-auto max-w-4xl">
        <header className="header-band">
          <p className="label">PhisGuard tool</p>
          <h1 className="mt-3 heading-1">URL Inspector</h1>
          <p className="mt-4 max-w-3xl body-lg">Review a link&rsquo;s structure for indicators that may deserve a closer look. This is a local heuristic analysis&mdash;not a malware scan or a check of the website&rsquo;s live reputation.</p>
        </header>
        <InspectorForm />
      </div>
    </>
  );
}