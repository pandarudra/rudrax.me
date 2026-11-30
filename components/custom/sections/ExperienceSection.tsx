"use client";

import { FadeIn } from "../ui/FadeIn";
import { useState } from "react";
import { DrawablyBadge, DrawablyCircle, DrawablyUnderline } from "drawably/react";
import { ACCENT, Hand, Mono, SectionHeader } from "../ui/Sketch";
import { sectionCopy } from "@/lib/section-copy";
import { experiences } from "@/constants";

export const ExperienceSection = () => {
  // Phones show the first bullet per role; the rest open on demand.
  const [open, setOpen] = useState<Record<number, boolean>>({});

  return (
    <section
      id="experience"
      className="transition-colors duration-300 py-12 sm:py-28 px-5 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeader index="03" file="experience.log" title="Experience" note="where I've shipped code" copy={sectionCopy.experience} />

        {/* dashed rail reads as a pencil guide line */}
        <div className="flex flex-col gap-9 sm:gap-20 border-l-2 border-dashed border-foreground/20 pl-8 sm:pl-12 ml-3">
          {experiences.map((exp, i) => (
            <FadeIn key={`${exp.company}-${exp.role}`} delay={i * 0.15} className="relative">
              {/* hand-drawn node on the rail */}
              <span className="absolute -left-11.25 sm:-left-15.25 top-1 bg-[#e8ebe6] dark:bg-[#0e0f0c]">
                <DrawablyCircle stroke={ACCENT} className="size-6 inline-flex items-center justify-center">
                  <Mono className="text-[11px] accent-text">{String(experiences.length - i).padStart(2, "0")}</Mono>
                </DrawablyCircle>
              </span>

              <Mono className="block text-sm sm:text-base text-muted-foreground mb-2">{exp.date}</Mono>
              <h3 className="font-heading text-[22px] leading-snug sm:text-4xl text-foreground mb-2 sm:mb-3">{exp.role}</h3>

              <p className="text-base sm:text-xl text-foreground mb-4 sm:mb-6">
                <span className="text-muted-foreground">@ </span>
                <a href={exp.companyUrl} target="_blank" rel="noopener noreferrer" className="hit focus-visible:outline-2 outline-offset-4">
                  <DrawablyUnderline stroke={ACCENT}>{exp.company}</DrawablyUnderline>
                </a>
                <span className="text-muted-foreground text-base"> · {exp.location}</span>
                {i === 0 && <Hand className="ml-3 -rotate-2 text-base">current!</Hand>}
              </p>

              <ul
                className={`space-y-2.5 sm:space-y-3 mb-2 sm:mb-6 max-w-3xl ${
                  open[i] ? "" : "max-sm:[&>li:nth-child(n+2)]:hidden"
                }`}
              >
                {exp.desc.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] sm:text-[17px] leading-relaxed text-muted-foreground">
                    <span aria-hidden className="accent-text shrink-0 select-none">
                      <Mono>›</Mono>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {exp.desc.length > 1 && (
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
                  aria-expanded={!!open[i]}
                  className="hit sm:hidden mb-4 ml-6 text-sm accent-text focus-visible:outline-2"
                >
                  <Mono>{open[i] ? "show less" : `+${exp.desc.length - 1} more`}</Mono>
                </button>
              )}

              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                {exp.tech.map((t) => (
                  <DrawablyBadge key={t} stroke="var(--muted-foreground)">
                    <Mono>{t}</Mono>
                  </DrawablyBadge>
                ))}
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};
