"use client";
import type { Project, SocialLink } from "@/lib/types";
import { MotionConfig } from "motion/react";

import { About } from "@/components/site/About";
import { Contact } from "@/components/site/Contact";
import { Faq } from "@/components/site/Faq";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Navbar } from "@/components/site/Navbar";
import { ProjectsShowcase } from "@/components/site/ProjectsShowcase";
import { English } from "./Language";
import { useEffect } from "react";
export function Home({
  projects,
  socialLinks,
  english = false,
}: {
  projects: Project[];
  socialLinks: SocialLink[];
  english?: boolean;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => console.warn("Service worker registration failed"));
  }, []);
  return (
    <English.Provider value={english}>
      <MotionConfig reducedMotion="user">
        <Navbar links={socialLinks} />
        {/* One gradient wraps every section so the background never breaks. */}
        <main className="bg-page-gradient overflow-x-clip">
          <Hero />
          <About />
          <ProjectsShowcase projects={projects} />
          <Contact />
          <Faq />
        </main>
        <Footer links={socialLinks} />
      </MotionConfig>
    </English.Provider>
  );
}
