"use client";

import React, { useRef, useState, useEffect } from "react";
import { FadeIn } from "../ui/FadeIn";
import { Award, ChevronLeft, ChevronRight } from "lucide-react";
import { DrawablyButton, DrawablyUnderline } from "drawably/react";
import { ACCENT, INK, Mono, SectionHeader, SketchCard } from "../ui/Sketch";
import { certificates } from "@/constants/certificate.c";
import { sectionCopy } from "@/lib/section-copy";


interface CertificateData {
  title: string;
  issuer: string;
  date: string;
  color?: string;
  iconColor: string;
  url?: string;
  image_url?: string;
}

const StaticCard = ({ cert, tilt }: { cert: CertificateData; tilt: string }) => (
  <div className={`${tilt} transition-transform duration-300 hover:rotate-0 hover:-translate-y-1`}>
    <SketchCard className="w-64 sm:w-90 h-48 sm:h-60 p-5 sm:p-7 flex flex-col justify-between">
      <div className="w-full">
        {cert.image_url ? (
          <img src={cert.image_url} alt="" className="size-11 sm:size-12 mb-4 object-contain" />
        ) : (
          <Award className="size-7 mb-4 accent-text" aria-hidden />
        )}
        <h3 className="font-heading text-lg sm:text-xl mb-1.5 text-foreground leading-snug line-clamp-2">
          {cert.title}
        </h3>
        <p className="text-[15px] text-muted-foreground truncate">{cert.issuer}</p>
      </div>

      <div className="w-full flex items-baseline justify-between">
        <Mono className="text-sm text-muted-foreground">{cert.date}</Mono>
        {cert.url && (
          <a
            href={cert.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hit text-base text-foreground focus-visible:outline-2 outline-offset-4"
          >
            <DrawablyUnderline stroke={ACCENT}>verify ↗</DrawablyUnderline>
          </a>
        )}
      </div>
    </SketchCard>
  </div>
);

export const CertificatesSection = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [allCertificates, setAllCertificates] = useState<CertificateData[]>(certificates);

  useEffect(() => {
    const fetchCredlyBadges = async () => {
      try {
        const res = await fetch("/api/credly");
        if (!res.ok) return;
        const data = await res.json();
        if (data.data) {
          const credlyCerts: CertificateData[] = data.data.map((badge: {
            badge_template: { name: string; image_url?: string };
            issuer?: { entities?: { entity?: { name: string } }[]; summary?: string };
            issued_at_date?: string;
            id: string;
            image_url?: string;
          }) => {
            return {
              title: badge.badge_template.name,
              issuer: badge.issuer?.entities?.[0]?.entity?.name || badge.issuer?.summary?.replace('issued by ', '') || "Credly",
              date: badge.issued_at_date ? badge.issued_at_date.split('-')[0] : "",
              color: "from-amber-500/20 to-amber-500/5",
              iconColor: "text-amber-500",
              url: `https://www.credly.com/badges/${badge.id}/public_url`,
              image_url: badge.image_url || badge.badge_template?.image_url,
            };
          });
          setAllCertificates(prev => {
            // Avoid duplicates if called twice in dev mode
            const existingTitles = new Set(prev.map(c => c.title));
            const newCerts = credlyCerts.filter((c) => !existingTitles.has(c.title));
            return [...prev, ...newCerts];
          });
        }
      } catch (err) {
        console.error("Failed to fetch credly badges", err);
      }
    };
    fetchCredlyBadges();
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth < 640 ? 320 : 380;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const tilts = ["-rotate-1", "rotate-1", "rotate-0", "-rotate-[0.5deg]"];

  return (
    <section id="certificates" className="px-5 sm:px-6 py-12 sm:py-28 transition-colors duration-300 relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-6">
          <SectionHeader index="09" file="certs.pem" title="Certificates" note="the paper trail" copy={() => sectionCopy.certificates(allCertificates)} />
          <div className="hidden sm:flex items-center gap-3 mb-16 shrink-0">
            <DrawablyButton stroke={INK} onClick={() => scroll("left")} aria-label="Scroll left" className="size-11 text-foreground">
              <ChevronLeft className="size-5" />
            </DrawablyButton>
            <DrawablyButton stroke={INK} onClick={() => scroll("right")} aria-label="Scroll right" className="size-11 text-foreground">
              <ChevronRight className="size-5" />
            </DrawablyButton>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-8 overflow-x-auto snap-x snap-mandatory pt-3 pb-6 sm:pb-8 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {allCertificates.map((cert, i) => (
            <div key={cert.title} className="snap-start shrink-0">
              <FadeIn delay={0.05} y={20}>
                <StaticCard cert={cert} tilt={tilts[i % tilts.length]} />
              </FadeIn>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
