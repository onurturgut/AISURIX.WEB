"use client";
import { ImagePlus, X } from "lucide-react";
import { useId, useState, type DragEvent } from "react";

import { cn } from "@/lib/utils";

export function ImageUpload({
  label,
  hint,
  accept,
  preview,
  onSelect,
}: {
  label: string;
  hint: string;
  accept: string;
  preview: string | null;
  onSelect: (file: File | null) => void;
}) {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const allowed = accept.split(",").map((t) => t.trim());

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!allowed.includes(file.type)) {
      setError("Bu dosya türü desteklenmiyor.");
      return;
    }
    setError(null);
    onSelect(file);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    take(event.dataTransfer.files[0]);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        {preview ? (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" aria-hidden="true" />
            Kaldır
          </button>
        ) : null}
      </div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-foreground/25 p-5 text-center transition-colors hover:border-foreground/60 has-focus-visible:border-foreground",
          dragging && "border-foreground bg-accent",
        )}
      >
        {preview ? (
          <img
            src={preview}
            alt={`${label} önizlemesi`}
            className="max-h-28 rounded-sm object-contain"
          />
        ) : (
          <>
            <ImagePlus className="size-6" strokeWidth={1.4} aria-hidden="true" />
            <span className="text-sm font-medium">Sürükleyip bırakın veya seçin</span>
          </>
        )}
        <span className="text-xs text-muted-foreground">{hint}</span>
        <input
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}
