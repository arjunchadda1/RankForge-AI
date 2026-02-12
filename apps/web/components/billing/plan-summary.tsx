import { Card } from "@rankforge/ui/components/base/card";

export function PlanSummary() {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-slate-900">Current plan: Pro</h2>
      <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
        <p>Monthly AI token quota</p>
        <p className="font-medium">1,000,000</p>
        <p>Tracked keywords</p>
        <p className="font-medium">2,500</p>
        <p>Usage-based overage</p>
        <p className="font-medium">Enabled</p>
      </div>
      <button type="button" className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        Manage in Stripe portal
      </button>
    </Card>
  );
}
