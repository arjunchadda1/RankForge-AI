import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { ArticleEditor } from "@/components/editor/article-editor";

interface ArticleEditorPageProps {
  params: {
    articleId: string;
  };
}

export default function ArticleEditorPage({ params }: ArticleEditorPageProps) {
  return (
    <PageShell title={`Article ${params.articleId}`} subtitle="Draft, optimize, score, and publish content with AI assistance.">
      <ArticleEditor articleId={params.articleId} />
    </PageShell>
  );
}
