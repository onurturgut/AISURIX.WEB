"use client";
import type { Project } from "@/lib/types";
import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { Button } from "@/components/ui/button";

export function EditProjectPage({ project }: { project: Project | undefined }) {
  if (!project) {
    return (
      <div className="rounded-md border bg-card">
        <EmptyState
          icon={FileQuestion}
          title="Proje bulunamadı."
          description="Düzenlemek istediğiniz proje mevcut değil veya kaldırılmış."
          action={
            <Button asChild variant="outline">
              <Link href="/admin/projects">Projelere dön</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <ProjectForm mode="edit" project={project} />;
}
