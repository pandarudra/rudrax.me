"use client";

import { AnimatedText } from "../ui/AnimatedText";
import { FadeIn } from "../ui/FadeIn";
import { DrawablyCircle, DrawablyList } from "drawably/react";
import { ACCENT, Hand, HandBar, INK, Mono, SectionHeader, SketchCard } from "../ui/Sketch";
import { sectionCopy } from "@/lib/section-copy";
import { profile, education, codingStats, milestones } from "@/constants";

export const AboutSection = () => {
  return (
    <section
      id="about"
      className="relative px-5 sm:px-6 py-12 sm:py-28 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto w-full">
        <SectionHeader index="01" file="about.md" title="About me" note="the short version" copy={sectionCopy.about} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 lg:gap-14">
          {/* LEFT: philosophy + stats */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-10">
            <FadeIn delay={0.1} className="relative">
              <Mono className="block mb-3 sm:mb-4 text-sm text-muted-foreground">{"// core philosophy"}</Mono>
              <AnimatedText
                text={profile.philosophy}
                className="text-[19px] sm:text-[34px] leading-[1.45] text-foreground"
              />
            </FadeIn>

            <FadeIn delay={0.2}>
              <SketchCard className="p-5 sm:p-8">
                <Mono className="block mb-6 text-sm text-muted-foreground">{"// competitive.stats"}</Mono>
                <div className="space-y-5 sm:space-y-6">
                  {codingStats.map((stat, i) => (
                    <div key={stat.label}>
                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <span className="text-base sm:text-lg text-foreground">
                          {stat.label}
                          {stat.highlight && (
                            <Mono className="ml-2 accent-text text-lg">{stat.highlight}</Mono>
                          )}
                        </span>
                        <Mono className="text-sm text-muted-foreground text-right">{stat.value}</Mono>
                      </div>
                      <HandBar pct={stat.width} delay={0.1 * (i + 1)} />
                    </div>
                  ))}
                </div>
              </SketchCard>
            </FadeIn>
          </div>

          {/* RIGHT: education + milestones */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-10">
            <FadeIn delay={0.3}>
              <SketchCard className="p-5 sm:p-8">
                <Mono className="block mb-5 text-sm text-muted-foreground">{"// education"}</Mono>
                <p className="font-heading text-xl sm:text-2xl text-foreground mb-2">{education.degree}</p>
                <p className="text-base text-muted-foreground mb-5 sm:mb-6">{education.school}</p>
                <div className="flex items-center gap-4">
                  <DrawablyCircle stroke={ACCENT} className="px-3 py-1">
                    <Mono className="text-lg text-foreground whitespace-nowrap">CGPA {education.cgpa}</Mono>
                  </DrawablyCircle>
                  <Hand className="rotate-2 text-base">not bad, right?</Hand>
                </div>
              </SketchCard>
            </FadeIn>

            <FadeIn delay={0.4}>
              <SketchCard className="p-5 sm:p-8">
                <Mono className="block mb-5 text-sm text-muted-foreground">{"// milestones"}</Mono>
                <DrawablyList stroke={INK} marker="check" className="space-y-4 sm:space-y-5">
                  {milestones.map((m) => (
                    <li key={m.title}>
                      <span className="block font-heading text-base sm:text-lg text-foreground">{m.title}</span>
                      <span className="block text-[15px] text-muted-foreground mt-1">{m.desc}</span>
                    </li>
                  ))}
                </DrawablyList>
              </SketchCard>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
};
