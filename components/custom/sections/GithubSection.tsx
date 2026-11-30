"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { FadeIn } from "../ui/FadeIn";
import { Hand, Mono, SectionHeader, SketchCard, bitcount } from "../ui/Sketch";
import { GitHubCalendar } from "react-github-calendar";
import { useTheme } from "next-themes";
import { useAccentPalette } from "../AccentProvider";
import { sectionCopy, type Activity } from "@/lib/section-copy";

/**
 * Generate a 5-stop color scale between two hex colors.
 * Level 0 = base (near-transparent), Level 4 = full accent.
 */
function generateColorScale(base: string, accent: string): [string, string, string, string, string] {
  const hexToRgb = (hex: string) => {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const rgbToHex = (r: number, g: number, b: number) =>
    "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  const [br, bg, bb] = hexToRgb(base);
  const [ar, ag, ab] = hexToRgb(accent);

  const mix = (t: number) =>
    rgbToHex(br + (ar - br) * t, bg + (ag - bg) * t, bb + (ab - bb) * t);

  return [base, mix(0.25), mix(0.5), mix(0.75), accent];
}

// ~9px blocks: the smallest size where single days are still tappable-looking and readable.
const MIN_SCALE = 0.6;

export const GithubSection = () => {
  const [year, setYear] = useState<number | "last">("last");
  const [mounted, setMounted] = useState(false);
  const { theme, resolvedTheme } = useTheme();
  const palette = useAccentPalette();

  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  // The calendar fetches its own data; keep a copy for the commits.graph export.
  const activityRef = useRef<Activity[] | null>(null);
  const captureActivity = useCallback(<T extends Activity>(data: T[]) => {
    activityRef.current = data;
    return data;
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        // The calendar needs approximately 1150px to render completely with padding and labels
        const targetWidth = 1150;
        if (containerWidth < targetWidth) {
          // Shrink to fit on tablets; on phones stop at a readable size and let it scroll sideways.
          setScale(Math.max(MIN_SCALE, (containerWidth - 16) / targetWidth));
        } else {
          setScale(1);
        }
      }
    };

    // Run on mount/state updates and bind listener
    handleResize();
    window.addEventListener("resize", handleResize);

    // Add a small timeout to ensure layout has fully settled
    const timer = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
    };
  }, [mounted, year]); // Recalculate if year changes (in case widget dimensions shift)

  // When the graph scrolls, open on the most recent weeks (the right edge).
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [scale, year]);

  const calendarTheme = mounted && (resolvedTheme || theme) === "light" ? "light" : "dark";

  // Build accent-aware color theme for the heatmap
  const heatmapTheme = {
    light: generateColorScale("#e8ebe6", palette.accentLight),
    dark: generateColorScale("#1a1b19", palette.accentDark),
  };

  return (
    <section className="py-12 sm:py-28 px-5 sm:px-6 relative transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <SectionHeader index="08" file="commits.graph" title="Open Source" note="every square is a day of work"
          copy={() => sectionCopy.openSource(activityRef.current, year)}
        />

        <FadeIn delay={0.1} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-3 sm:mb-8">
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
            A visual record of my engineering output. Active contributor across personal projects and open-source.
          </p>
          <label className="flex items-center gap-3 shrink-0">
            <Mono className="text-sm text-muted-foreground">--year</Mono>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value === "last" ? "last" : Number(e.target.value))}
              className={`${bitcount.className} h-11 px-4 bg-transparent border border-dashed border-foreground/40 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus-visible:ring-2`}
              style={{ "--tw-ring-color": "var(--ap)" } as React.CSSProperties}
            >
              <option value="last">last 12 months</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </label>
        </FadeIn>

        <FadeIn delay={0.2} className="w-full">
          <div
            ref={containerRef}
            className="w-full overflow-x-auto overscroll-x-contain py-4 [scrollbar-width:thin]"
          >
            <div
              className="relative mx-auto transition-[height] duration-300 ease-out"
              style={{ width: `${1150 * scale}px`, height: mounted ? `${Math.max(120, 260 * scale)}px` : "220px" }}
            >
              <div
                style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: "1150px" }}
                className="absolute left-0 top-0"
              >
                <SketchCard frameClassName="w-full" className={`${bitcount.className} p-8 sm:p-10 w-full flex justify-center`}>
                  {mounted ? (
                    <GitHubCalendar
                      username="pandarudra"
                      transformData={captureActivity}
                      colorScheme={calendarTheme}
                      theme={heatmapTheme}
                      year={year}
                      blockSize={15}
                      blockMargin={6}
                      fontSize={14}
                    />
                  ) : (
                    <div className="w-[1080px] h-[150px] animate-pulse bg-foreground/5" />
                  )}
                </SketchCard>
              </div>
            </div>
          </div>
          {scale === MIN_SCALE && <Hand className="mt-1 -rotate-1 text-base">← swipe for older weeks</Hand>}
        </FadeIn>
      </div>
    </section>
  );
};
