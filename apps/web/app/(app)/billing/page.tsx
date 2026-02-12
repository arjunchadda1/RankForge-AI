import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { PlanSummary } from "@/components/billing/plan-summary";

export default function BillingPage() {
  return (
    <PageShell title="Billing" subtitle="Manage Stripe subscription, invoices, and usage-based overages.">
      <PlanSummary />
    </PageShell>
  );
}
