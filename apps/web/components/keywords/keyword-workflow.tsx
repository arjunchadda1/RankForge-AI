import Link from "next/link";

import { Card } from "@rankforge/ui/components/base/card";

interface KeywordWorkflowProps {
  keywordId: string;
}

const flow = [
  "SERP top 10 fetched",
  "Competitor headings extracted",
  "Content brief generated",
  "Article draft created",
  "Score + optimization suggestions saved"
];

export function KeywordWorkflow({ keywordId }: KeywordWorkflowProps) {
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-base font-semibold text-slate-900">Pipeline status</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>
      <Link
        href={`/articles/${keywordId}`}
        className="inline-flex rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Open article editor
      </Link>
    </div>
  );
}
