import { Card } from "@rankforge/ui/components/base/card";

const rows = [
  { label: "Total organizations", value: "38" },
  { label: "Queued jobs", value: "127" },
  { label: "Failed jobs (24h)", value: "4" },
  { label: "OpenAI spend (MTD)", value: "$312.47" }
];

export function AdminPanel() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {rows.map((row) => (
        <Card key={row.label}>
          <p className="text-sm text-slate-600">{row.label}</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{row.value}</p>
        </Card>
      ))}
    </div>
  );
}
