"use client";
import { useEnglish } from "./Language";
import type { PointerEvent } from "react";

import { SERVICES, EN_SERVICES, type Service } from "@/lib/site";
import { Reveal } from "./Reveal";

function ServiceCard({ service }: { service: Service }) {
  const Icon = service.icon;

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <article
      onPointerMove={onPointerMove}
      className={`service-card service-${service.number} group relative h-full overflow-hidden rounded-3xl p-6 md:p-10`}
    >
      <div
        aria-hidden="true"
        className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <Icon
            className="size-14 transition-transform duration-700 ease-out group-hover:-translate-y-1 md:size-16"
            strokeWidth={1.1}
            aria-hidden="true"
          />
          <span className="text-label text-foreground">{service.number}</span>
        </div>
        <h3 className="mt-10 font-display text-2xl font-bold tracking-tight md:mt-20 md:text-3xl">
          {service.title}
        </h3>
        <p className="mt-4 max-w-md text-base leading-relaxed text-foreground">
          {service.description}
        </p>
      </div>
    </article>
  );
}

export function Services() {
  const en = useEnglish();
  return (
    <div id="hizmetler" className="scroll-mt-24 pt-20 md:pt-32">
      <Reveal className="flex items-end justify-between gap-6 border-b border-foreground/20 pb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          {en ? "Services" : "Hizmetler"}
        </h2>
        <p className="text-label text-foreground">
          {String(SERVICES.length).padStart(2, "0")} {en ? "FIELDS" : "ALAN"}
        </p>
      </Reveal>
      <ul className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2 md:gap-5">
        {(en ? EN_SERVICES : SERVICES).map((service, i) => (
          <li key={service.number}>
            <Reveal delay={(i % 2) * 0.08} className="h-full">
              <ServiceCard service={service} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
