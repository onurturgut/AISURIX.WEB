import { RootLayout } from "@/components/RootLayout";
export { metadata } from "@/components/RootLayout";
export const viewport = { themeColor: "#000000" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="en">{children}</RootLayout>;
}
