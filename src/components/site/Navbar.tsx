"use client";
import { useEnglish } from "./Language";
import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandLogo } from "@/components/BrandLogo";
import { NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";

import type { SocialLink } from "@/lib/types";
import { SocialMenu } from "./SocialLinks";
export function Navbar({ links }: { links: SocialLink[] }) {
  const en = useEnglish();
  const items = NAV_ITEMS.map((item, index) => ({
    ...item,
    label: en ? ["About", "Services", "Projects", "Contact"][index] : item.label,
  }));
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled ? "border-foreground/10 bg-background/60 backdrop-blur-md" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[110rem] items-center justify-between gap-2 px-3 sm:px-5 md:h-20 lg:px-10">
        <a href="#top" className="text-xs min-[360px]:text-sm sm:text-lg">
          <BrandLogo />
        </a>

        <nav
          aria-label={en ? "Main menu" : "Ana menü"}
          className="hidden items-center gap-6 lg:flex"
        >
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 text-sm font-medium text-foreground"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-foreground transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
          <a
            href="#iletisim"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-primary pr-2 pl-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-foreground"
          >
            {en ? "Get in touch" : "İletişime Geç"}
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <a
            href={en ? "/" : "/en"}
            lang={en ? "tr" : "en"}
            aria-label={en ? "Türkçe" : "English"}
            className="text-xs font-semibold px-1 py-2"
          >
            {en ? "TR" : "EN"}
          </a>
          <SocialMenu links={links} />
          <Sheet>
            <SheetTrigger
              className="flex size-9 sm:size-11 items-center justify-center rounded-full border border-foreground/20 lg:hidden"
              aria-label={en ? "Open menu" : "Menüyü aç"}
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="flex w-full flex-col justify-between sm:max-w-sm">
              <div>
                <SheetTitle className="text-lg">
                  <BrandLogo />
                </SheetTitle>
                <nav aria-label={en ? "Mobile menu" : "Mobil menü"} className="mt-12 flex flex-col">
                  {items.map((item, i) => (
                    <SheetClose asChild key={item.href}>
                      <a
                        href={item.href}
                        className="flex items-baseline justify-between border-b border-foreground/15 py-5 font-display text-3xl font-bold tracking-tight"
                      >
                        {item.label}
                        <span className="text-label text-muted-foreground">0{i + 1}</span>
                      </a>
                    </SheetClose>
                  ))}
                </nav>
              </div>
              <SheetClose asChild>
                <a
                  href="#iletisim"
                  className="inline-flex h-14 items-center justify-between rounded-full bg-primary px-6 text-base font-medium text-primary-foreground"
                >
                  {en ? "Get in touch" : "İletişime Geç"}
                  <ArrowUpRight className="size-5" aria-hidden="true" />
                </a>
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
