"use client";
import { useEnglish } from "./Language";
import { BRAND, FOUNDER } from "@/lib/site";
import type { SocialLink } from "@/lib/types";
import { Reveal } from "./Reveal";
import { SocialIcons } from "./SocialLinks";

export function Footer({ links }: { links: SocialLink[] }) {
  const en = useEnglish();
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-[110rem] px-5 pt-20 pb-8 md:px-10 md:pt-32">
        <Reveal className="flex flex-col gap-10 border-b border-background/20 pb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-label text-background/60">LET'S WORK TOGETHER</p>
            <a
              href="#iletisim"
              className="mt-5 inline-block font-display text-3xl font-bold tracking-tight underline-offset-8 hover:underline md:text-5xl"
            >
              {en ? "Let’s discuss your project." : "Projenizi konuşalım."}
            </a>
          </div>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:gap-14">
            <SocialIcons links={links} />
          </div>
        </Reveal>

        <p aria-hidden="true" className="text-wordmark overflow-hidden pt-[0.2em] pb-[0.08em]">
          {BRAND}
        </p>

        <div className="flex flex-col gap-2 border-t border-background/20 pt-6 text-sm text-background/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {BRAND}</p>
          <p>Designed &amp; Developed by {FOUNDER}</p>
        </div>
      </div>
    </footer>
  );
}
