import Image from "next/image";
import { BRAND } from "@/lib/site";

export function BrandLogo() {
  return (
    <span className="inline-flex items-center gap-2 font-display font-bold tracking-tight">
      <Image
        src="/favicon.svg"
        alt=""
        width={36}
        height={36}
        className="size-7 sm:size-9"
        unoptimized
      />
      {BRAND}
    </span>
  );
}
