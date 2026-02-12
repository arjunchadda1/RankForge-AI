"use client";

import { Card } from "@rankforge/ui/components/base/card";

const stats = [
  { label: "Articles", value: 24 },
  { label: "Tracked keywords", value: 186 },
  { label: "Avg SEO score", value: "82.4" },
  { label: "AI tokens used", value: "147k" }
];

export function UsageOverview() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <p className="text-sm text-slate-600">{stat.label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
        </Card>
      ))}
    </div>
  );
}
