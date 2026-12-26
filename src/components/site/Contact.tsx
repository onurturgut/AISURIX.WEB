"use client";
import { useEnglish } from "./Language";
import { ContactForm } from "./ContactForm";
import { Reveal, SectionLabel } from "./Reveal";

export function Contact() {
  const en = useEnglish();
  return (
    <section
      id="iletisim"
      aria-labelledby="iletisim-baslik"
      className="mx-auto max-w-[110rem] scroll-mt-20 px-5 pt-28 md:px-10 md:pt-48"
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <Reveal className="md:col-span-5">
          <SectionLabel>{en ? "03 — CONTACT" : "03 — İLETİŞİM"}</SectionLabel>
          <h2
            id="iletisim-baslik"
            className="mt-8 font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] text-balance md:text-7xl"
          >
            {en ? "Let’s build together." : "Birlikte geliştirelim."}
          </h2>
          <p className="mt-8 max-w-sm text-lg leading-relaxed text-muted-foreground">
            {en
              ? "Tell me about your project and we’ll turn it into a digital solution together."
              : "Aklınızdaki projeyi anlatın, birlikte dijital bir çözüme dönüştürelim."}
          </p>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-7 md:pt-4">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
