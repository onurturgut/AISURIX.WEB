"use client";
import { useEnglish } from "./Language";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

import { BRAND, FOUNDER } from "@/lib/site";

const EASE = [0.16, 1, 0.3, 1] as const;

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
});

export function Hero() {
  const en = useEnglish();
  const letters = Array.from(BRAND);

  return (
    <section
      id="top"
      className="relative mx-auto flex max-w-[110rem] flex-col px-5 pt-24 pb-6 md:min-h-svh md:px-10 md:pt-28 md:pb-8"
    >
      <motion.div
        {...fadeUp(0.1)}
        className="flex items-center justify-between gap-6 border-b border-foreground/20 pb-4"
      >
        <p className="text-label">INDEPENDENT DIGITAL STUDIO</p>
        <p className="text-label hidden text-muted-foreground sm:block">{FOUNDER}</p>
      </motion.div>

      <div className="flex flex-col justify-center py-[clamp(2.5rem,12vw,4rem)] md:flex-1 md:py-10">
        {/* Masked split-letter reveal; the padding keeps the dotted İ inside the mask. */}
        <h1 aria-label={BRAND} className="text-wordmark overflow-hidden pt-[0.16em] pb-[0.05em]">
          {letters.map((letter, i) => (
            <motion.span
              key={`${letter}-${i}`}
              aria-hidden="true"
              className="relative inline-block"
              initial={{ top: "115%" }}
              animate={{ top: "0%" }}
              transition={{ duration: 1.1, delay: 0.25 + i * 0.045, ease: EASE }}
            >
              {letter}
            </motion.span>
          ))}
        </h1>
      </div>

      <motion.div
        aria-hidden="true"
        className="h-px origin-left bg-foreground/20"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.7, ease: EASE }}
      />

      <div className="grid gap-5 pt-6 md:grid-cols-12 md:items-end md:gap-8 md:pt-8">
        <motion.p
          {...fadeUp(0.85)}
          className="font-display text-2xl leading-tight font-bold tracking-tight md:col-span-4 md:text-4xl"
        >
          {en ? "A fresh perspective on the digital world." : "Dijital dünyanın yeni perspektifi."}
        </motion.p>
        <motion.p
          {...fadeUp(0.95)}
          className="max-w-md text-base leading-relaxed text-muted-foreground md:col-span-4"
        >
          {en
            ? "I turn ideas into digital experiences through websites, mobile apps and custom business software."
            : "Web geliştirme, mobil uygulama ve işletmelere özel yazılım çözümleriyle fikirleri dijital deneyimlere dönüştürüyorum."}
        </motion.p>
        <motion.div
          {...fadeUp(1.05)}
          className="flex items-center justify-between gap-3 md:col-span-4 md:justify-end"
        >
          <a
            href="#iletisim"
            className="group inline-flex h-14 items-center gap-3 rounded-full bg-primary pl-5 pr-2 text-sm font-medium text-primary-foreground hover:bg-foreground"
          >
            {en ? "Get in touch" : "İletişime Geç"}
            <span className="flex size-9 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </a>
          <a
            href="#hakkimda"
            aria-label={en ? "Scroll to About" : "Hakkımda bölümüne in"}
            className="group flex size-14 shrink-0 items-center justify-center rounded-full border border-foreground/30 transition-colors duration-500 hover:bg-foreground hover:text-background lg:size-16"
          >
            <ArrowDown
              className="size-6 transition-transform duration-500 group-hover:translate-y-1"
              aria-hidden="true"
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
