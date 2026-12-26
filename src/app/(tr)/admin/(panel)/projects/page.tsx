import { ProjectsPage } from "@/components/admin/ProjectsPage";
import { requireAdmin } from "@/lib/server/auth";
import { getProjects } from "@/lib/server/db";
export const metadata = { title: "Projeler — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  const projects = await getProjects();
  return <ProjectsPage projects={projects} />;
}
