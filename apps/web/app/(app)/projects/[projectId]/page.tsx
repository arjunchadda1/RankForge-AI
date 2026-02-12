import Link from "next/link";

import { Card } from "@rankforge/ui/components/base/card";
import { PageShell } from "@rankforge/ui/components/base/page-shell";

interface ProjectDetailPageProps {
  params: {
    projectId: string;
  };
}

const keywords = ["best crm software", "saas onboarding checklist", "b2b lead generation tactics"];

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <PageShell title={`Project ${params.projectId}`} subtitle="Keyword-level SERP intelligence and AI content workflows.">
      <div className="space-y-4">
        {keywords.map((keyword) => {
          const encoded = encodeURIComponent(keyword);
          return (
            <Card key={keyword} className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-800">{keyword}</p>
              <Link href={`/keywords/${encoded}`} className="text-sm font-medium text-brand-600 hover:text-brand-700">
                Analyze keyword
              </Link>
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
