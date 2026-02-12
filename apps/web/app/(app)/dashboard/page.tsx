import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { UsageOverview } from "@/components/dashboard/usage-overview";

export default function DashboardPage() {
  return (
    <PageShell title="Dashboard" subtitle="Track account usage, content throughput, and SEO performance.">
      <UsageOverview />
    </PageShell>
  );
}
