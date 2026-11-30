"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import {
  SiReact,
  SiNextdotjs,
  SiSvelte,
  SiTailwindcss,
  SiTypescript,
  SiJavascript,
  SiCplusplus,
  SiNodedotjs,
  SiExpress,
  SiSocketdotio,
  SiPostgresql,
  SiNestjs,
  SiWebrtc,
} from "react-icons/si";
import { DrawablyCircle, DrawablyUnderline } from "drawably/react";
import { bitcount } from "../ui/Sketch";

type Tech = { icon: React.ElementType; label: string };

const row1: Tech[] = [
  { icon: SiReact, label: "React.js" },
  { icon: SiNextdotjs, label: "Next.js" },
  { icon: SiSvelte, label: "SvelteKit" },
  { icon: SiTailwindcss, label: "Tailwind CSS" },
  { icon: SiTypescript, label: "TypeScript" },
  { icon: SiJavascript, label: "JavaScript" },
  { icon: SiCplusplus, label: "C++" },
];

const row2: Tech[] = [
  { icon: SiNodedotjs, label: "Node.js" },
  { icon: SiExpress, label: "Express.js" },
  { icon: SiSocketdotio, label: "Socket.IO" },
  { icon: SiPostgresql, label: "PostgreSQL" },
  { icon: SiReact, label: "React Native" },
  { icon: SiNestjs, label: "NestJS" },
  { icon: SiWebrtc, label: "WebRTC" },
];

// Big row: each tech gets a hand-drawn loop around it.
const CircledItem = ({ icon: Icon, label }: Tech) => (
  <li className="shrink-0">
    <DrawablyCircle stroke="var(--ap)" className="inline-flex items-center gap-2 sm:gap-3 px-3 py-2 sm:px-4 sm:py-3">
      <Icon aria-hidden className="size-5 sm:size-8 shrink-0 text-[var(--ap)]" />
      <span className={`${bitcount.className} text-xl sm:text-4xl text-foreground whitespace-nowrap`}>
        {label}
      </span>
    </DrawablyCircle>
  </li>
);

// Quiet row: muted label with a pen underline.
const UnderlinedItem = ({ icon: Icon, label }: Tech) => (
  <li className="shrink-0 flex items-center gap-2.5 text-muted-foreground transition-colors duration-300 hover:text-foreground">
    <Icon aria-hidden className="size-5 sm:size-6 shrink-0" />
    <DrawablyUnderline stroke="var(--ap)">
      <span className={`${bitcount.className} text-base sm:text-2xl whitespace-nowrap`}>{label}</span>
    </DrawablyUnderline>
  </li>
);

// Three identical copies; the track slides by one copy (-33.333%) so the loop is seamless.
const Track = ({
  items,
  Item,
  reverse,
  gap,
}: {
  items: Tech[];
  Item: (t: Tech) => React.ReactElement;
  reverse?: boolean;
  gap: string;
}) => (
  <div
    className={`flex w-max motion-safe:animate-marquee hover:[animation-play-state:paused] ${
      reverse ? "[animation-direction:reverse]" : ""
    }`}
  >
    {[0, 1, 2].map((copy) => (
      <ul key={copy} aria-hidden={copy > 0} className={`flex items-center ${gap}`}>
        {items.map((t) => (
          <Item key={t.label} {...t} />
        ))}
      </ul>
    ))}
  </div>
);

export const MarqueeSection = () => {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Scroll nudges the rows in opposite directions on top of the constant drift.
  const x1 = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const x2 = useTransform(scrollYProgress, [0, 1], [-160, 0]);

  return (
    <section
      ref={containerRef}
      aria-label="Tech stack"
      className="relative overflow-hidden py-6 sm:py-16"
    >
      <p className="mx-auto mb-3 max-w-7xl px-5 text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground sm:mb-12 sm:px-8">
        Currently in my{" "}
        <DrawablyUnderline stroke="var(--ap)">
          <span className="text-foreground">toolbox</span>
        </DrawablyUnderline>
      </p>

      <div className="flex flex-col gap-3 py-4 sm:gap-12 sm:py-8 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <motion.div style={{ x: x1 }}>
          <Track items={row1} Item={CircledItem} gap="gap-12 pr-12 sm:gap-28 sm:pr-28" />
        </motion.div>
        <motion.div style={{ x: x2 }}>
          <Track items={row2} Item={UnderlinedItem} reverse gap="gap-8 pr-8 sm:gap-16 sm:pr-16" />
        </motion.div>
      </div>
    </section>
  );
};
