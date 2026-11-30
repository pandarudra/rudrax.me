"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { DrawablyCard, DrawablyCircle } from "drawably/react";
import { INK, Mono } from "./Sketch";

/**
 * Bottom-right speed dial: shows how far down the page you are,
 * tap to reveal "top" / "bottom" jumps.
 */
export const ScrollDial = () => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const pct = useTransform(scrollYProgress, (v) =>
    String(Math.round(v * 100)).padStart(2, "0"),
  );

  // Close on outside tap or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const jump = (to: "top" | "bottom") => {
    window.scrollTo({
      top: to === "top" ? 0 : document.documentElement.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    });
    setOpen(false);
  };

  const options = [
    { to: "top" as const, label: "top", Icon: ArrowUp },
    { to: "bottom" as const, label: "bottom", Icon: ArrowDown },
  ];

  return (
    <div
      ref={rootRef}
      className="fixed right-4 sm:right-6 z-40 flex flex-col items-end gap-3"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <AnimatePresence>
        {open && (
          <motion.ul
            id="scroll-dial-menu"
            className="flex flex-col items-end gap-2"
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              open: {
                transition: { staggerChildren: 0.05, staggerDirection: -1 },
              },
              closed: {},
            }}
          >
            {options.map(({ to, label, Icon }) => (
              <motion.li
                key={to}
                variants={{
                  open: { opacity: 1, y: 0, scale: 1 },
                  closed: { opacity: 0, y: 12, scale: 0.9 },
                }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
              >
                <DrawablyCard
                  stroke={INK}
                  className="bg-[#e8ebe6]/95 dark:bg-[#0e0f0c]/95"
                >
                  <button
                    type="button"
                    onClick={() => jump(to)}
                    className="flex h-11 min-w-28 items-center justify-between gap-3 px-4 text-foreground transition-colors hover:accent-text active:translate-y-px focus-visible:outline-2"
                  >
                    <Mono className="text-sm">{label}</Mono>
                    <Icon className="size-4" />
                  </button>
                </DrawablyCard>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close scroll menu" : "Scroll to top or bottom"}
        aria-expanded={open}
        aria-controls="scroll-dial-menu"
        className="relative grid size-14 place-items-center rounded-full bg-[#e8ebe6]/90 dark:bg-[#0e0f0c]/90 backdrop-blur-sm text-foreground transition-transform active:scale-95 focus-visible:outline-2 outline-offset-4"
      >
        {/* progress ring fills as you scroll */}
        <svg
          aria-hidden
          viewBox="0 0 56 56"
          className="absolute inset-0 -rotate-90"
        >
          <motion.circle
            cx="28"
            cy="28"
            r="25"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ pathLength: ring, stroke: "var(--ap)" }}
          />
        </svg>
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Mono className="text-sm">[x]</Mono>
            </motion.span>
          ) : (
            <motion.span
              key="pct"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Mono className="text-[15px] tabular-nums">
                <motion.span>{pct}</motion.span>
                <span className="text-[10px] text-muted-foreground">%</span>
              </Mono>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
};
