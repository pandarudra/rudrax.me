"use client";

import { useEffect, useState } from "react";
import { Folder, FolderOpen, Github, ExternalLink, Star, ChevronDown } from "lucide-react";
import { DrawablyCircle, DrawablyUnderline } from "drawably/react";
import { FadeIn } from "../ui/FadeIn";
import { ACCENT, Hand, INK, Mono, SectionHeader, SketchCard } from "../ui/Sketch";
import { projects } from "@/constants";
import { sectionCopy } from "@/lib/section-copy";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type Repo = {
  name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
};

const PREVIEW = 8;

// Repos already shown in the Projects section
const featured = new Set(
  projects.map((p) => p.github.split("/").pop()!.toLowerCase())
);

export const OthersSection = () => {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [open, setOpen] = useState<Repo | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    // ponytail: unauthenticated API, 60 req/hr per visitor IP — fine for one call per page load
    fetch("https://api.github.com/users/pandarudra/repos?per_page=100&sort=pushed")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Repo[]) =>
        setRepos(data.filter((r) => !r.fork && !featured.has(r.name.toLowerCase())))
      )
      .catch(() => setRepos([]));
  }, []);

  return (
    <section
      id="others"
      className="py-12 sm:py-24 px-5 sm:px-6 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeader index="07" file="others/" title="Others" note="the rest of the drawer" copy={() => sectionCopy.others(repos ?? [])} />

        <FadeIn delay={0.1}>
          <SketchCard className="p-3 sm:p-5">
            {repos === null ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {Array.from({ length: PREVIEW }).map((_, i) => (
                  <div key={i} className="h-11 animate-pulse bg-foreground/5" />
                ))}
              </div>
            ) : repos.length === 0 ? (
              <p className="text-center py-6 text-muted-foreground">
                <Hand className="text-lg mr-2">couldn&apos;t reach GitHub.</Hand>
                <a href="https://github.com/pandarudra?tab=repositories" target="_blank" rel="noreferrer" className="hit">
                  <DrawablyUnderline stroke={ACCENT}>see them there instead</DrawablyUnderline>
                </a>
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1">
                  {(showAll ? repos : repos.slice(0, PREVIEW)).map((r) => (
                    <button
                      key={r.name}
                      type="button"
                      onClick={() => setOpen(r)}
                      className="group flex items-center gap-2 h-11 px-3 text-left min-w-0 transition-colors hover:bg-foreground/5 focus-visible:outline-2 outline-offset-2"
                    >
                      <Folder className="size-4 shrink-0 accent-text group-hover:hidden" />
                      <FolderOpen className="size-4 shrink-0 accent-text hidden group-hover:block" />
                      <Mono className="text-[14px] text-muted-foreground group-hover:text-foreground truncate">
                        {r.name}
                      </Mono>
                    </button>
                  ))}
                </div>
                {repos.length > PREVIEW && (
                  <div className="flex justify-center mt-4 pt-4 border-t border-dashed border-foreground/20">
                    <button
                      type="button"
                      onClick={() => setShowAll((v) => !v)}
                      aria-expanded={showAll}
                      className="inline-flex items-center gap-1.5 h-10 px-4 text-base text-foreground focus-visible:outline-2 outline-offset-2"
                    >
                      <DrawablyUnderline key={String(showAll)} stroke={ACCENT}>
                        {showAll ? "show less" : `ls -a  (${repos.length})`}
                      </DrawablyUnderline>
                      <ChevronDown className={`size-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                )}
              </>
            )}
          </SketchCard>
        </FadeIn>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="rounded-none border-0 bg-[#e8ebe6] dark:bg-[#0e0f0c] p-0 shadow-none">
          {open && (
            <SketchCard className="p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-3 pr-6">
                <FolderOpen className="size-7 accent-text shrink-0" />
                <DialogTitle className="font-heading text-2xl font-normal text-foreground break-all">
                  {open.name}
                </DialogTitle>
              </div>
              <DialogDescription className="text-base text-muted-foreground leading-relaxed">
                {open.description || "No description provided."}
              </DialogDescription>
              <Mono className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {open.language && <span>{open.language}</span>}
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3.5" /> {open.stargazers_count}
                </span>
                <span>updated {new Date(open.pushed_at).toLocaleDateString()}</span>
              </Mono>
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <a
                  href={open.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hit inline-flex items-center gap-2 text-base text-foreground focus-visible:outline-2 outline-offset-4"
                >
                  <Github className="size-4" />
                  <DrawablyUnderline stroke={INK}>source</DrawablyUnderline>
                </a>
                {open.homepage && (
                  <a href={open.homepage} target="_blank" rel="noreferrer" className="hit focus-visible:outline-2 outline-offset-4">
                    <DrawablyCircle stroke={ACCENT} className="inline-flex items-center gap-2 px-4 py-1.5 text-base accent-text">
                      <ExternalLink className="size-4" />
                      live
                    </DrawablyCircle>
                  </a>
                )}
              </div>
            </SketchCard>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
