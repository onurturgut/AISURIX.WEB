import { Home } from "@/components/site/Home";
import { publicContent } from "@/lib/server/db";
export const dynamic = "force-dynamic";
export const metadata = {
  description:
    "Onur Turğut’s independent digital studio. Websites, mobile apps, custom business software and SEO & GEO.",
};
export default async function Page() {
  const { projects, links } = await publicContent();
  return <Home english projects={projects} socialLinks={links} />;
}
