"use client";

import { FadeIn } from "../ui/FadeIn";
import { DrawablyDivider } from "drawably/react";
import { INK_FAINT, Mono, SectionHeader } from "../ui/Sketch";
import { sectionCopy } from "@/lib/section-copy";
import { services } from "@/constants";

export const ServicesSection = () => {
  return (
    <section id="services" className="transition-colors duration-300 py-12 sm:py-28 px-5 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeader index="02" file="services.ts" title="Services" note="what I actually do" copy={sectionCopy.services} />

        <div>
          {services.map((service, i) => (
            <FadeIn key={service.title} delay={i * 0.08}>
              <div className="group grid grid-cols-[auto_1fr] md:grid-cols-[120px_1fr_1.3fr] gap-x-4 sm:gap-x-6 md:gap-x-10 gap-y-1.5 py-5 sm:py-10 items-baseline">
                <Mono className="inline-block text-2xl sm:text-5xl accent-text transition-transform duration-300 group-hover:-rotate-6 origin-left">
                  {service.num}
                </Mono>
                <h3 className="font-heading text-xl sm:text-3xl text-foreground">{service.title}</h3>
                <p className="col-start-2 md:col-start-3 text-[15px] sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                  {service.desc}
                </p>
              </div>
              {i < services.length - 1 && <DrawablyDivider stroke={INK_FAINT} />}
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};
