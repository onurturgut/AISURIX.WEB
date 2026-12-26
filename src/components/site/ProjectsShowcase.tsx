"use client";
import { useEnglish } from "./Language";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import type { Project } from "@/lib/types";
import { DeviceMockups } from "./DeviceMockups";
import { Reveal, SectionLabel } from "./Reveal";

const EASE = [0.16, 1, 0.3, 1] as const;

const slide = {
  enter: (dir: number) => ({ x: `${dir * 100}%` }),
  center: { x: 0 },
  exit: (dir: number) => ({ x: `${dir * -100}%` }),
};

/** Screenshot that slides horizontally inside a fixed device screen. */
function SlidingScreen({
  id,
  src,
  alt,
  dir,
}: {
  id: string;
  src: string | null;
  alt: string;
  dir: number;
}) {
  return (
    <AnimatePresence initial={false} custom={dir}>
      {src ? (
        <motion.img
          key={id}
          src={src}
          alt={alt}
          custom={dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.8, ease: EASE }}
          className="absolute inset-0 size-full object-cover object-top"
        />
      ) : null}
    </AnimatePresence>
  );
}

function NavButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const en = useEnglish();
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={
        direction === "prev"
          ? en
            ? "Previous project"
            : "Önceki proje"
          : en
            ? "Next project"
            : "Sonraki proje"
      }
      className={
        "flex size-14 shrink-0 items-center justify-center rounded-full border border-foreground/30 transition-colors duration-500 enabled:cursor-pointer enabled:hover:bg-foreground enabled:hover:text-background disabled:opacity-30 lg:absolute lg:top-[38%] lg:size-16 " +
        (direction === "prev" ? "lg:left-0" : "lg:right-0")
      }
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectsShowcase({ projects }: { projects: Project[] }) {
  const en = useEnglish();
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start" });
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const previous = useRef(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      const next = emblaApi.selectedScrollSnap();
      setDir(next >= previous.current ? 1 : -1);
      previous.current = next;
      setIndex(next);
    };
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const total = projects.length;
  const current = projects[index];
  const canPrev = total > 0 && index > 0;
  const canNext = total > 0 && index < total - 1;
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  return (
    <section
      id="projeler"
      aria-labelledby="projeler-baslik"
      className="mx-auto max-w-[110rem] scroll-mt-20 px-5 pt-28 md:px-10 md:pt-48"
    >
      <Reveal className="grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <SectionLabel>{en ? "02 — PORTFOLIO" : "02 — PORTFÖY"}</SectionLabel>
          <h2
            id="projeler-baslik"
            className="mt-8 font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] md:text-7xl lg:text-8xl"
          >
            {en ? "Selected projects." : "Seçili projeler."}
          </h2>
        </div>
        <p
          className="font-display text-xl font-bold tracking-tight tabular-nums md:col-span-4 md:text-right md:text-2xl"
          aria-live="polite"
          aria-label={`${en ? "Project" : "Proje"} ${total > 0 ? index + 1 : 0} / ${total}`}
        >
          {pad(total > 0 ? index + 1 : 0)}
          <span className="mx-2 text-muted-foreground">/</span>
          <span className="text-muted-foreground">{pad(total)}</span>
        </p>
      </Reveal>

      <Reveal delay={0.1} className="relative mt-12 md:mt-20">
        <motion.div
          className="touch-pan-y lg:px-28"
          onPanEnd={(_, info) => {
            if (info.offset.x < -60) emblaApi?.scrollNext();
            else if (info.offset.x > 60) emblaApi?.scrollPrev();
          }}
        >
          <DeviceMockups
            desktop={
              <SlidingScreen
                id={current?.id ?? "empty"}
                src={current?.desktopImageUrl ?? null}
                alt={
                  current
                    ? `${current.name} ${en ? "desktop screenshot" : "masaüstü ekran görüntüsü"}`
                    : ""
                }
                dir={dir}
              />
            }
            mobile={
              <SlidingScreen
                id={current?.id ?? "empty"}
                src={current?.mobileImageUrl ?? null}
                alt={
                  current
                    ? `${current.name} ${en ? "mobile screenshot" : "mobil ekran görüntüsü"}`
                    : ""
                }
                dir={dir}
              />
            }
          />
        </motion.div>

        <div className="mt-10 flex items-center justify-between gap-5 lg:mx-auto lg:mt-12 lg:max-w-md">
          <NavButton direction="prev" disabled={!canPrev} onClick={() => emblaApi?.scrollPrev()} />
          <div
            role="progressbar"
            aria-label={en ? "Project progress" : "Proje ilerlemesi"}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={total > 0 ? index + 1 : 0}
            className="h-px flex-1 bg-foreground/20"
          >
            <div
              className="h-px bg-foreground transition-[width] duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <NavButton direction="next" disabled={!canNext} onClick={() => emblaApi?.scrollNext()} />
        </div>
      </Reveal>

      <div className="mx-auto mt-12 max-w-4xl md:mt-16">
        {total === 0 ? (
          <Reveal className="flex flex-col items-center text-center">
            <span className="flex size-14 items-center justify-center rounded-full border border-foreground/25">
              <Layers className="size-5" strokeWidth={1.4} aria-hidden="true" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-bold tracking-tight md:text-3xl">
              {en ? "No projects published yet." : "Henüz yayınlanmış proje bulunmuyor."}
            </h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              {en
                ? "Completed projects will appear here with desktop and mobile previews."
                : "Tamamlanan çalışmalar eklendiğinde bu vitrinde, masaüstü ve mobil görünümleriyle sergilenecek."}
            </p>
          </Reveal>
        ) : (
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex">
              {projects.map((project) => (
                <article
                  key={project.id}
                  aria-roledescription="slayt"
                  className="grid min-w-0 flex-[0_0_100%] gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-8"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 md:gap-5">
                      {project.logoUrl ? (
                        <img
                          src={project.logoUrl}
                          alt={`${project.businessName} ${en ? "logo" : "logosu"}`}
                          loading="lazy"
                          className="size-11 shrink-0 rounded-xl object-contain md:size-16"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="size-11 shrink-0 rounded-full border border-foreground/25 md:size-16"
                        />
                      )}
                      <h3 className="min-w-0 font-display text-xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-3xl md:text-4xl">
                        {project.name}
                      </h3>
                    </div>
                    <p className="mt-3 max-w-xl text-base leading-relaxed wrap-anywhere text-muted-foreground">
                      {project.description}
                    </p>
                    {project.technologies.length > 0 ? (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <li
                            key={tech}
                            className="text-label rounded-full border border-foreground/25 px-3 py-2 wrap-anywhere"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex h-12 items-center gap-3 self-start rounded-full bg-primary pr-2 pl-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-foreground"
                    >
                      {en ? "Visit website" : "Siteyi incele"}
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </span>
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
