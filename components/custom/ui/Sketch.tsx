"use client";

import localFont from "next/font/local";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { DrawablyCard, DrawablyHighlight, DrawablyUnderline } from "drawably/react";
import "drawably/style.css";
import { FadeIn } from "./FadeIn";

// Self-hosted latin subset: next/font/google has no fallback metrics for Bitcount and Turbopack warns on every build.
export const bitcount = localFont({ src: "../../../public/fonts/BitcountSingle-latin.woff2", display: "swap" });

// Pen colours. Ink is the default sketch line, accent is the "marker" for emphasis.
export const INK = "color-mix(in srgb, var(--foreground) 55%, transparent)";
export const INK_FAINT = "color-mix(in srgb, var(--foreground) 22%, transparent)";
export const ACCENT = "var(--ap)";

/** Handwritten margin note (Virgil). */
export const Hand = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`font-lf accent-text ${/\b(hidden|block|flex)\b/.test(className) ? "" : "inline-block"} ${className}`}>
    {children}
  </span>
);

/** Pixel-mono label for indices, numbers and file names. */
export const Mono = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`${bitcount.className} ${className}`}>{children}</span>
);

/** Copies a section in the format its file name promises (about.md → markdown, skills.json → JSON …). */
const CopyFile = ({ file, getText }: { file: string; getText: () => string }) => {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setState("done");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 1800);
  };
  return (
    <span className="inline-flex items-center gap-2 ml-2 align-middle">
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${file}`}
        title={`Copy ${file}`}
        className="inline-grid size-11 place-items-center -my-3 -mx-2 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-2 outline-offset-0"
      >
        {state === "done" ? <Check className="size-4 accent-text" /> : <Copy className="size-4" />}
      </button>
      <span aria-live="polite" className="text-sm">
        {state === "done" && <Hand className="-rotate-2">copied!</Hand>}
        {state === "fail" && <span className="text-destructive">copy failed</span>}
      </span>
    </span>
  );
};

/** `01 / about.md` + pen-underlined title + a tilted handwritten note. */
export const SectionHeader = ({
  index,
  file,
  title,
  note,
  copy,
  className = "",
}: {
  index: string;
  file: string;
  title: string;
  note?: string;
  /** Builds the clipboard text; shows a copy button when given. */
  copy?: () => string;
  className?: string;
}) => (
  <FadeIn className={`mb-7 sm:mb-16 ${className}`}>
    <p className="mb-2 sm:mb-3 text-[13px] sm:text-base text-muted-foreground">
      <Mono className="accent-text">{index}</Mono>
      <Mono> / {file}</Mono>
      {copy && <CopyFile file={file} getText={copy} />}
    </p>
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <h2 className="font-heading text-[32px] leading-tight sm:text-6xl tracking-tight text-foreground">
        <DrawablyUnderline stroke={ACCENT} width={3}>
          {title}
        </DrawablyUnderline>
      </h2>
      {note && <Hand className="hidden sm:inline-block -rotate-3 text-xl pb-1">{note}</Hand>}
    </div>
  </FadeIn>
);

/** Sketched frame. Padding goes on the inner div because drawably's card padding is unlayered. */
export const SketchCard = ({
  children,
  className = "",
  frameClassName = "",
  stroke = INK,
}: {
  children: ReactNode;
  className?: string;
  frameClassName?: string;
  stroke?: string;
}) => (
  <DrawablyCard stroke={stroke} className={frameClassName}>
    <div className={className}>{children}</div>
  </DrawablyCard>
);

/** Marker-swipe progress bar that draws itself in from the left when scrolled into view. */
export const HandBar = ({ pct, delay = 0 }: { pct: string; delay?: number }) => (
  <div className="relative h-4">
    <div aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-foreground/20" />
    <motion.div
      className="absolute inset-y-0 left-0 origin-left"
      style={{ width: pct }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 60, damping: 18, delay }}
    >
      <DrawablyHighlight stroke={ACCENT} fill={ACCENT} className="block h-full leading-4">
        &nbsp;
      </DrawablyHighlight>
    </motion.div>
  </div>
);
