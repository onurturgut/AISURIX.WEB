import { Home } from "@/components/site/Home";
import { publicContent } from "@/lib/server/db";
export const dynamic = "force-dynamic";
export const metadata = {
  description:
    "Onur Turğut'un bağımsız dijital stüdyosu. Web sitesi geliştirme, mobil uygulama, işletmelere özel yazılım ve SEO & GEO.",
};
export default async function Page() {
  const { projects, links } = await publicContent();
  return <Home projects={projects} socialLinks={links} />;
}
