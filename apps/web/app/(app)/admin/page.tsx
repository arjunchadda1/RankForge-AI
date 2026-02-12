import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { AdminPanel } from "@/components/admin/admin-panel";

export default function AdminPage() {
  return (
    <PageShell title="Admin" subtitle="Platform visibility across tenants, queue throughput, and AI cost health.">
      <AdminPanel />
    </PageShell>
  );
}
