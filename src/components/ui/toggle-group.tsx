"use client";
import * as Toggle from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";
export const ToggleGroup = Toggle.Root;
export function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof Toggle.Item>) {
  return (
    <Toggle.Item
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-md border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}
