import { PageShell } from "@rankforge/ui/components/base/page-shell";

import { ProjectList } from "@/components/projects/project-list";

export default function ProjectsPage() {
  return (
    <PageShell title="Projects" subtitle="Manage keyword clusters, competitor analysis, and article pipelines.">
      <ProjectList />
    </PageShell>
  );
}
