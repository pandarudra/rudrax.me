"use client";

import React, { useEffect, useState } from "react";
import { FadeIn } from "../ui/FadeIn";
import { DrawablyCircle, DrawablyDivider, DrawablyUnderline } from "drawably/react";
import { ACCENT, Hand, HandBar, INK_FAINT, Mono, SectionHeader, SketchCard, bitcount } from "../ui/Sketch";
import { sectionCopy } from "@/lib/section-copy";
import { leetcode_username, skillCategories } from "@/constants";

interface LeetCodeData {
  totalSolved: number;
  easySolved: number;
  totalEasy: number;
  mediumSolved: number;
  totalMedium: number;
  hardSolved: number;
  totalHard: number;
  ranking: number;
  acceptanceRate: number;
  contestAttend: number;
  contestRating: number;
  contestGlobalRanking: number;
  totalParticipants: number;
  contestTopPercentage: number;
  contestParticipation: { rating: number; startTime: number }[];
}

const ContestLineGraph = ({ data }: { data: { rating: number; startTime: number }[] }) => {
  if (!data || data.length === 0) return <div className="h-[120px]" />;

  const minRating = Math.min(...data.map(d => d.rating));
  const maxRating = Math.max(...data.map(d => d.rating));
  const range = maxRating - minRating || 1;

  // viewBox 0 0 400 120
  const width = 400;
  const height = 120;
  const paddingY = 20; // top/bottom padding
  const graphHeight = height - paddingY * 2;
  
  const points = data.map((d, i) => {
    const x = data.length > 1 ? (i / (data.length - 1)) * width : width / 2;
    const y = paddingY + graphHeight - ((d.rating - minRating) / range) * graphHeight;
    return `${x},${y}`;
  });
  
  const linePath = `M ${points.join(' L ')}`;
  
  // Get the last point to draw the dot
  const lastX = data.length > 1 ? width : width / 2;
  const lastY = paddingY + graphHeight - ((data[data.length - 1].rating - minRating) / range) * graphHeight;

  return (
    <div className="w-full h-[120px] relative mt-8">
      <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <path
          d={linePath}
          fill="none"
          style={{ stroke: "var(--ap)" }}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={lastX}
          cy={lastY}
          r="4"
          fill="var(--background)"
          style={{ stroke: "var(--ap)" }}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Label for the last point */}
      <div 
        className={`${bitcount.className} absolute text-sm accent-text`}
        style={{
          left: `100%`,
          top: `${(lastY / height) * 100}%`,
          transform: 'translate(-100%, 12px)'
        }}
      >
        {Math.round(data[data.length - 1].rating)}
      </div>
      
      <div className={`${bitcount.className} absolute -bottom-2.5 left-0 text-xs text-muted-foreground`}>
        2024
      </div>
      <div className={`${bitcount.className} absolute -bottom-2.5 right-0 text-xs text-muted-foreground`}>
        2025
      </div>
    </div>
  );
};

const ContestBarChart = ({ topPercentage }: { topPercentage: number }) => {
  // Simulate a normal distribution (bell curve) of 24 bars
  const numBars = 24;
  const bars = Array.from({ length: numBars }).map((_, i) => {
    const x = (i - (numBars / 2 - 0.5)) / (numBars / 6); 
    const val = Math.exp(-0.5 * x * x);
    return Math.max(0.05, val); // min height
  });

  // Highlight the bar corresponding to top %
  // top 20% means 80th percentile.
  const targetIndex = Math.floor(((100 - topPercentage) / 100) * numBars);
  const safeIndex = Math.max(0, Math.min(numBars - 1, targetIndex));

  return (
    <div className="w-full h-[100px] flex items-end justify-between gap-[2px] sm:gap-[4px] mt-10">
      {bars.map((val, i) => (
        <div
          key={i}
          className={`flex-1 rounded-t-[2px] transition-all ${
            i === safeIndex 
              ? "accent-bg"
              : "bg-foreground/15"
          }`}
          style={{ height: `${val * 100}%` }}
        />
      ))}
    </div>
  );
};

export const SkillsLeetCodeSection = () => {
  const [lcData, setLcData] = useState<LeetCodeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const cacheKey = `leetcode_data_${leetcode_username}`;
        const cached = localStorage.getItem(cacheKey);
        
        if (cached) {
          const { timestamp, data } = JSON.parse(cached);
          // Cache for 1 hour (3600000 ms)
          if (Date.now() - timestamp < 3600000) {
            setLcData(data);
            setLoading(false);
            return;
          }
        }

        const [statsRes, contestRes] = await Promise.all([
          fetch(`https://leetcode-api-faisalshohag.vercel.app/${leetcode_username}`),
          fetch(`https://alfa-leetcode-api.onrender.com/${leetcode_username}/contest`)
        ]);
        let data: any = {};
        let contestData: any = {};

        if (statsRes.ok) {
          try { data = await statsRes.json(); } catch(e) {}
        }
        if (contestRes.ok) {
          try { contestData = await contestRes.json(); } catch(e) {}
        }
        
        const totalSubmissions = data.matchedUserStats?.totalSubmissionNum?.find((d: any) => d.difficulty === "All")?.submissions || 1;
        const acSubmissions = data.matchedUserStats?.acSubmissionNum?.find((d: any) => d.difficulty === "All")?.submissions || 0;
        
        const validParticipation = contestData.contestParticipation
          ? contestData.contestParticipation.filter((c: any) => c.attended).map((c: any) => ({
              rating: c.rating,
              startTime: c.contest.startTime
            }))
          : [];

        const parsedData = {
          totalSolved: data.totalSolved || 0,
          easySolved: data.easySolved || 0,
          totalEasy: data.totalEasy || 1000,
          mediumSolved: data.mediumSolved || 0,
          totalMedium: data.totalMedium || 2000,
          hardSolved: data.hardSolved || 0,
          totalHard: data.totalHard || 1000,
          ranking: data.ranking || 0,
          acceptanceRate: Number(((acSubmissions / totalSubmissions) * 100).toFixed(1)),
          
          contestAttend: contestData.contestAttend || 0,
          contestRating: contestData.contestRating || 0,
          contestGlobalRanking: contestData.contestGlobalRanking || 0,
          totalParticipants: contestData.totalParticipants || 0,
          contestTopPercentage: contestData.contestTopPercentage || 0,
          contestParticipation: validParticipation,
        };

        // Only cache if we actually got valid data to prevent caching empty/error states
        if (data.totalSolved || contestData.contestAttend) {
          localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: Date.now(),
            data: parsedData
          }));
        }

        setLcData(parsedData);
      } catch (err) {
        console.error("Failed to fetch LeetCode data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);



  const pct = (a = 0, b = 1) => `${Math.min(100, (a / (b || 1)) * 100).toFixed(1)}%`;
  const show = (v: React.ReactNode) => (loading ? "…" : v);
  const difficulties = [
    { label: "easy", solved: lcData?.easySolved, total: lcData?.totalEasy, color: "text-[#00b8a3]" },
    { label: "medium", solved: lcData?.mediumSolved, total: lcData?.totalMedium, color: "text-[#ffc01e]" },
    { label: "hard", solved: lcData?.hardSolved, total: lcData?.totalHard, color: "text-[#ef4743]" },
  ];

  return (
    <section id="skills" className="px-5 sm:px-6 py-12 sm:py-28 transition-colors duration-300 relative">
      <div className="max-w-6xl mx-auto">
        {/* SKILLS: a spec sheet, one row per category */}
        <div>
          <SectionHeader index="04" file="skills.json" title="Skills" note="tools, not buzzwords" copy={sectionCopy.skills} />

          <div>
            {skillCategories.map((category, idx) => (
              <FadeIn key={category.title} delay={idx * 0.06}>
                <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] gap-x-10 gap-y-1.5 py-4 sm:py-7 items-baseline">
                  <Mono className="text-sm sm:text-lg text-foreground">
                    {category.title.toLowerCase().replace(/ & | /g, "_")}
                    <span className="text-muted-foreground">/</span>
                    <span className="ml-2 text-xs text-muted-foreground align-super">{category.skills.length}</span>
                  </Mono>
                  <ul className="flex flex-wrap gap-x-2 gap-y-1 text-base sm:text-xl text-muted-foreground">
                    {category.skills.map((skill, i) => (
                      <li key={skill} className="transition-colors hover:text-foreground">
                        {skill}
                        {i < category.skills.length - 1 && <span className="ml-2 text-foreground/25">/</span>}
                      </li>
                    ))}
                  </ul>
                </div>
                {idx < skillCategories.length - 1 && <DrawablyDivider stroke={INK_FAINT} />}
              </FadeIn>
            ))}
          </div>
        </div>

        {/* LEETCODE */}
        {(!loading && (!lcData || lcData.totalSolved === 0)) ? null : (
          <div className="mt-14 sm:mt-32">
            <SectionHeader index="05" file="leetcode.stats" title="LeetCode" note="pulled live from the API"
              copy={lcData ? () => sectionCopy.leetcode(lcData, leetcode_username) : undefined}
            />

            <div className="grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-5 sm:gap-8 mb-5 sm:mb-8">
              <FadeIn delay={0.1}>
                <SketchCard frameClassName="h-full" className="h-full p-5 sm:p-10 flex flex-col justify-between gap-6 sm:gap-8">
                  <div>
                    <Mono className="block text-sm text-muted-foreground mb-4">{"// problems solved"}</Mono>
                    <DrawablyCircle stroke={ACCENT} className="inline-block px-5 py-2">
                      <Mono className="text-5xl sm:text-8xl text-foreground">{show(lcData?.totalSolved || 0)}</Mono>
                    </DrawablyCircle>
                  </div>
                  <dl className="grid grid-cols-2 gap-6">
                    <div>
                      <dt className="text-sm text-muted-foreground mb-1">Acceptance</dt>
                      <dd><Mono className="text-2xl text-foreground">{show(`${lcData?.acceptanceRate}%`)}</Mono></dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground mb-1">Ranking</dt>
                      <dd><Mono className="text-2xl text-foreground">{show(lcData?.ranking?.toLocaleString())}</Mono></dd>
                    </div>
                  </dl>
                </SketchCard>
              </FadeIn>

              <FadeIn delay={0.2}>
                <SketchCard frameClassName="h-full" className="h-full p-5 sm:p-10 flex flex-col justify-between gap-6 sm:gap-8">
                  <div className="space-y-5 sm:space-y-7">
                    <Mono className="block text-sm text-muted-foreground">{"// by difficulty"}</Mono>
                    {difficulties.map((d, i) => (
                      <div key={d.label}>
                        <div className="flex items-baseline justify-between mb-2">
                          <Mono className={`text-lg ${d.color}`}>{d.label}</Mono>
                          <Mono className="text-sm text-muted-foreground">
                            {show(<><span className="text-foreground text-lg">{d.solved ?? 0}</span> / {d.total ?? 0}</>)}
                          </Mono>
                        </div>
                        <HandBar pct={loading ? "0%" : pct(d.solved, d.total)} delay={0.15 * i} />
                      </div>
                    ))}
                  </div>
                  <a
                    href={`https://leetcode.com/u/${leetcode_username}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hit self-end text-base text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <DrawablyUnderline stroke={ACCENT}>view profile ↗</DrawablyUnderline>
                  </a>
                </SketchCard>
              </FadeIn>
            </div>

            {/* contest API is flaky; no card beats a card full of zeros */}
            {(loading || (lcData?.contestAttend ?? 0) > 0) && (
            <FadeIn delay={0.3}>
              <SketchCard className="p-5 sm:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
                  <div className="lg:col-span-2 flex flex-col justify-between">
                    <dl className="flex flex-wrap gap-8 sm:gap-14">
                      <div>
                        <dt className="text-sm text-muted-foreground mb-1">Contest rating</dt>
                        <dd><Mono className="text-4xl accent-text">{show(Math.round(lcData?.contestRating || 0).toLocaleString())}</Mono></dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground mb-1">Global ranking</dt>
                        <dd>
                          <Mono className="text-2xl text-foreground">{show(lcData?.contestGlobalRanking?.toLocaleString())}</Mono>
                          <Mono className="text-sm text-muted-foreground"> / {lcData?.totalParticipants?.toLocaleString()}</Mono>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground mb-1">Attended</dt>
                        <dd><Mono className="text-2xl text-foreground">{show(lcData?.contestAttend)}</Mono></dd>
                      </div>
                    </dl>
                    {!loading && lcData?.contestParticipation && (
                      <ContestLineGraph data={lcData.contestParticipation} />
                    )}
                  </div>

                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Top</p>
                      <Mono className="text-4xl text-foreground">{show(`${lcData?.contestTopPercentage}%`)}</Mono>
                      <Hand className="ml-3 -rotate-3 text-base">of all contestants</Hand>
                    </div>
                    {!loading && lcData && lcData.contestTopPercentage > 0 && (
                      <ContestBarChart topPercentage={lcData.contestTopPercentage} />
                    )}
                  </div>
                </div>
              </SketchCard>
            </FadeIn>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
