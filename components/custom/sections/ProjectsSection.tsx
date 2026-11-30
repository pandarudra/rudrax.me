"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, Github, FileCode, ImageOff, ChevronDown } from "lucide-react";
import { DrawablyCircle, DrawablyUnderline } from "drawably/react";
import { FadeIn } from "../ui/FadeIn";
import { ACCENT, Hand, INK, Mono, SectionHeader, SketchCard, bitcount } from "../ui/Sketch";
import { projects } from "@/constants";
import { sectionCopy, slug } from "@/lib/section-copy";


export const ProjectsSection = () => {
  const [active, setActive] = useState(0);
  const project = projects[active];

  return (
    <section
      id="projects"
      className="py-12 sm:py-28 px-5 sm:px-6 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeader index="06" file="~/projects" title="Projects" note="pick a file, any file" copy={sectionCopy.projects} />

        <FadeIn delay={0.1}>
          <SketchCard>
            {/* path bar */}
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 sm:py-4 border-b border-dashed border-foreground/20">
              <Mono className="text-sm text-muted-foreground">
                <span className="accent-text">rudra@dev</span>:~/projects$ ls
              </Mono>
              <Mono className="text-xs text-muted-foreground">{projects.length} files</Mono>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[250px_1fr]">
              {/* mobile: file dropdown */}
              <div className="md:hidden border-b border-dashed border-foreground/20 p-3">
                <label className="relative flex items-center">
                  <span className="sr-only">Select project</span>
                  <FileCode className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
                  <select
                    value={active}
                    onChange={(e) => setActive(Number(e.target.value))}
                    className={`${bitcount.className} w-full h-11 pl-9 pr-9 appearance-none text-sm bg-transparent text-foreground border border-dashed border-foreground/40 focus:outline-none focus-visible:ring-2 cursor-pointer`}
                    style={{ "--tw-ring-color": "var(--ap)" } as React.CSSProperties}
                  >
                    {projects.map((p, i) => (
                      <option key={p.name} value={i}>
                        {slug(p.name)}.tsx
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 size-4 text-muted-foreground pointer-events-none" />
                </label>
              </div>

              {/* desktop: file list */}
              <div className="hidden md:flex flex-col gap-1 border-r border-dashed border-foreground/20 p-4">
                {projects.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={i === active}
                    className={`${bitcount.className} w-full flex items-center gap-2 px-2 py-2 text-[15px] text-left whitespace-nowrap transition-colors focus-visible:outline-2 outline-offset-2 ${
                      i === active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className={`accent-text transition-opacity ${i === active ? "opacity-100" : "opacity-0"}`}>▸</span>
                    {i === active ? (
                      <DrawablyUnderline key={p.name} stroke={ACCENT} className="truncate">
                        {slug(p.name)}.tsx
                      </DrawablyUnderline>
                    ) : (
                      <span className="truncate">{slug(p.name)}.tsx</span>
                    )}
                  </button>
                ))}
              </div>

              {/* detail pane */}
              <div className="p-5 sm:p-10 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={project.name}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Mono className="block text-sm accent-text mb-2">{`// ${project.category}`}</Mono>
                    <h3 className="font-heading text-2xl sm:text-4xl text-foreground mb-4 sm:mb-6">
                      {project.name}
                    </h3>

                    <SketchCard className="p-2 sm:p-3" frameClassName="mb-5 sm:mb-8">
                      <div className="aspect-video overflow-hidden bg-foreground/5">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={`Screenshot of ${project.name}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
                            <ImageOff className="size-6 opacity-60" />
                            <Hand className="text-lg">screenshot coming soon</Hand>
                          </div>
                        )}
                      </div>
                    </SketchCard>

                    <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6 sm:mb-8 max-w-2xl">
                      {project.desc}
                    </p>

                    <div className="flex flex-wrap items-center gap-6">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="hit inline-flex items-center gap-2 text-base text-foreground focus-visible:outline-2 outline-offset-4"
                      >
                        <Github className="size-4" />
                        <DrawablyUnderline stroke={INK}>source</DrawablyUnderline>
                      </a>
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          className="hit focus-visible:outline-2 outline-offset-4"
                        >
                          <DrawablyCircle stroke={ACCENT} className="inline-flex items-center gap-2 px-4 py-1.5 text-base accent-text">
                            <ExternalLink className="size-4" />
                            live demo
                          </DrawablyCircle>
                        </a>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </SketchCard>
        </FadeIn>
      </div>
    </section>
  );
};
