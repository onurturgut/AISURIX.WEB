"use client";
import Image from "next/image";
import { useEnglish } from "./Language";
import { FOUNDER } from "@/lib/site";
import { Reveal, SectionLabel } from "./Reveal";
import { Services } from "./Services";

const about = {
  tr: [
    "Teknoloji, tasarım ve dijital pazarlamayı bir araya getirerek işletmelerin dijital dünyada sürdürülebilir bir büyüme yakalamasına yardımcı oluyorum.",
    "Modern ve yüksek performanslı web siteleri, kullanıcı deneyimi odaklı mobil uygulamalar ve işletmelerin ihtiyaçlarına özel yazılım çözümleri geliştiriyorum. SEO ve GEO stratejileriyle markaların hem arama motorlarında hem de yapay zekâ destekli platformlarda daha görünür, erişilebilir ve rekabetçi olmasını hedefliyorum.",
    "Her projeyi yalnızca teknik açıdan değil; marka kimliği, müşteri deneyimi, pazarlama ve ticari hedefler doğrultusunda ele alıyorum. İş süreçlerini dijitalleştiren, operasyonel verimliliği artıran ve potansiyel müşterilere ulaşmayı kolaylaştıran çözümler üretiyorum.",
    "Amacım yalnızca yazılım geliştirmek değil, işletmelerin dijital yatırımlarını gerçek bir rekabet avantajına dönüştürmek ve uzun vadeli büyümelerine katkı sağlamak.",
  ],
  en: [
    "I bring technology, design and digital marketing together to help businesses achieve sustainable growth in the digital world.",
    "I build modern, high-performance websites, mobile apps designed around the user experience and custom software tailored to each business. I use SEO and GEO strategies to help brands become more visible, accessible and competitive across search engines and AI-powered platforms.",
    "I approach each project with its technical requirements, brand identity, customer experience, marketing strategy and business goals in mind. I create solutions that digitize business processes, improve operational efficiency and make it easier to reach potential customers.",
    "My goal is to turn businesses’ digital investments into a genuine competitive advantage and support their long-term growth through software.",
  ],
};

export function About() {
  const en = useEnglish();
  return (
    <section
      id="hakkimda"
      className="mx-auto max-w-[110rem] scroll-mt-20 px-5 pt-24 md:px-10 md:pt-40"
    >
      <div className="grid grid-cols-[32%_minmax(0,1fr)] gap-x-4 gap-y-8 sm:gap-x-8 md:grid-cols-12">
        <Reveal className="col-span-full">
          <SectionLabel>{en ? "01 — ABOUT" : "01 — HAKKIMDA"}</SectionLabel>
        </Reveal>
        <Reveal className="col-start-2 row-start-2 md:col-span-8 md:col-start-5">
          <h2 className="font-display text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-balance sm:text-5xl md:text-7xl lg:text-8xl">
            {en ? "From idea to digital product." : "Fikirden dijital ürüne."}
          </h2>
        </Reveal>
        <Reveal className="col-start-1 row-start-2 max-w-sm md:col-span-4 md:row-span-2">
          <figure className="overflow-hidden rounded-2xl md:rounded-3xl shadow-lg shadow-black/10">
            <Image
              src="/onur-turgut.jpg"
              alt={FOUNDER}
              width={959}
              height={1280}
              unoptimized
              className="aspect-[4/5] w-full object-cover object-[center_65%]"
            />
          </figure>
        </Reveal>
        <Reveal
          delay={0.1}
          className="col-span-full grid content-start gap-5 md:col-span-8 md:col-start-5 md:pt-8"
        >
          <p className="font-display text-base font-bold">{FOUNDER}</p>
          {(en ? about.en : about.tr).map((paragraph) => (
            <p
              key={paragraph}
              className="max-w-3xl text-base leading-relaxed md:text-lg lg:text-xl"
            >
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>

      <Services />
    </section>
  );
}
