"use client";
import { useEnglish } from "./Language";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQS, EN_FAQS } from "@/lib/site";
import { Reveal, SectionLabel } from "./Reveal";

export function Faq() {
  const en = useEnglish();
  return (
    <section
      id="sss"
      aria-labelledby="sss-baslik"
      className="mx-auto max-w-[110rem] scroll-mt-20 px-5 pt-28 pb-28 md:px-10 md:pt-48 md:pb-40"
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <Reveal className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <SectionLabel>
              {en ? "04 — FREQUENTLY ASKED QUESTIONS" : "04 — SIKÇA SORULAN SORULAR"}
            </SectionLabel>
            <h2
              id="sss-baslik"
              className="mt-8 font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] text-balance md:text-7xl"
            >
              {en ? "Your questions answered." : "Merak ettikleriniz."}
            </h2>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-7">
          <Accordion type="single" collapsible className="border-t border-foreground/25">
            {(en ? EN_FAQS : FAQS).map((item, i) => (
              <AccordionItem key={item.q} value={`faq-${i}`} className="border-foreground/25">
                <AccordionTrigger className="gap-6 py-7 font-display text-xl font-bold tracking-tight hover:no-underline md:text-2xl [&>svg]:size-5 [&>svg]:text-foreground">
                  <span className="flex gap-5">
                    <span className="text-label pt-2 text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-8 pl-10 text-base leading-relaxed text-foreground/80 md:text-lg md:leading-relaxed">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
