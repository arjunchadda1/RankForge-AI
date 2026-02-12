"use client";

import { useState } from "react";

import { Card } from "@rankforge/ui/components/base/card";

interface ArticleEditorProps {
  articleId: string;
}

const suggestions = [
  "Increase intro section depth to 120+ words.",
  "Include exact keyword in one H2 heading.",
  "Add 2 internal links to related pillar pages.",
  "Use transition phrases for readability."
];

export function ArticleEditor({ articleId }: ArticleEditorProps) {
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [content, setContent] = useState(`# Article ${articleId}\n\nWrite SEO-optimized content here...`);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Rich Text Editor</h2>
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{status}</span>
        </div>
        <textarea
          className="min-h-[420px] w-full rounded-md border border-slate-300 p-3 font-mono text-sm focus:border-brand-500 focus:outline-none"
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStatus("DRAFT")}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => setStatus("PUBLISHED")}
            className="rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Publish
          </button>
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">SEO Score</h3>
        <p className="text-3xl font-bold text-green-600">82/100</p>
        <p className="text-sm text-slate-600">Optimization suggestions</p>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          {suggestions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
