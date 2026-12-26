import { SocialLinksPage } from "@/components/admin/SocialLinksPage";
import { requireAdmin } from "@/lib/server/auth";
import { getLinks } from "@/lib/server/db";
export const metadata = { title: "Sosyal Bağlantılar — AİSURİX.WEB Yönetim" };
export default async function Page() {
  await requireAdmin();

  const socialLinks = await getLinks();
  return <SocialLinksPage socialLinks={socialLinks} />;
}
