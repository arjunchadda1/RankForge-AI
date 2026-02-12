import Link from "next/link";

import { Card } from "@rankforge/ui/components/base/card";

const projects = [
  { id: "proj_1", name: "SaaS SEO Cluster", keywords: 42 },
  { id: "proj_2", name: "Ecommerce Pillar Pages", keywords: 58 }
];

export function ProjectList() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {projects.map((project) => (
        <Card key={project.id} className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-slate-900">{project.name}</h3>
          <p className="text-sm text-slate-600">{project.keywords} tracked keywords</p>
          <Link
            href={`/projects/${project.id}`}
            className="mt-auto inline-flex w-fit rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
          >
            Open project
          </Link>
        </Card>
      ))}
    </div>
  );
}
