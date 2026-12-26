import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import "@/styles.css";

export const metadata: Metadata = {
  title: "AİSURİX.WEB — Independent Digital Studio",
  authors: [{ name: "Onur Turğut" }],
  icons: { icon: { url: "/favicon.svg?v=3", type: "image/svg+xml" }, apple: "/icon-192.png" },
  manifest: "/manifest.webmanifest",
  alternates: { languages: { tr: "/", en: "/en" } },
};

export function RootLayout({ children, lang }: { children: React.ReactNode; lang: string }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
