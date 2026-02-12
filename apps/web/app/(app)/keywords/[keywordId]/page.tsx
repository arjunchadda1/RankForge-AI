import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { KeywordWorkflow } from "@/components/keywords/keyword-workflow";

interface KeywordDetailPageProps {
  params: {
    keywordId: string;
  };
}

export default function KeywordDetailPage({ params }: KeywordDetailPageProps) {
  return (
    <PageShell title={`Keyword ${params.keywordId}`} subtitle="SERP analysis, competitor extraction, and brief generation pipeline.">
      <KeywordWorkflow keywordId={params.keywordId} />
    </PageShell>
  );
}
