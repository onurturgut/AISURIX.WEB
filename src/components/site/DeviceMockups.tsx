"use client";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The one desktop + phone mockup used everywhere (public showcase and admin
 * preview). Frames, sizes, positions and shadows never change; only what is
 * passed into the two screens does. Sizes use container units so the
 * proportions hold at any width. The background stays transparent.
 */
export function DeviceMockups({
  desktop,
  mobile,
  className,
}: {
  desktop?: ReactNode;
  mobile?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("@container mx-auto w-full max-w-5xl", className)}>
      <div className="relative pb-[1.2cqw]">
        {/* Monitor */}
        <div className="mx-auto w-[84%]">
          <div className="shadow-device rounded-[1.1cqw] border border-device-edge bg-device p-[0.9cqw]">
            <div className="bg-screen relative aspect-video overflow-hidden rounded-[0.4cqw]">
              {desktop}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mx-auto h-[7cqw] w-[13%] bg-linear-to-b from-device-stand-dark to-device-stand [clip-path:polygon(12%_0,88%_0,100%_100%,0_100%)]"
          />
          <div
            aria-hidden="true"
            className="mx-auto h-[0.9cqw] w-[30%] rounded-t-[0.5cqw] bg-device"
          />
        </div>

        {/* Phone, overlapping the monitor's bottom-right corner */}
        <div className="shadow-device absolute right-[3%] bottom-0 w-[16%] rounded-[2.4cqw] border border-device-edge bg-device p-[0.6cqw]">
          <div className="bg-screen relative aspect-[9/19.5] overflow-hidden rounded-[1.9cqw]">
            {mobile}
            <span
              aria-hidden="true"
              className="absolute top-[0.9cqw] left-1/2 z-10 h-[1.1cqw] w-[30%] -translate-x-1/2 rounded-full bg-device"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A screenshot filling a device screen. */
export function ScreenImage({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 size-full object-cover object-top"
    />
  );
}
