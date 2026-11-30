"use client";

import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { DrawablyCard, DrawablyDivider } from "drawably/react";
import { Hand, INK, INK_FAINT, Mono } from "./ui/Sketch";

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  // The status tag belongs to the hero; fade it out once reading starts.
  const { scrollY } = useScroll();
  const tagOpacity = useTransform(scrollY, [0, 160], [1, 0]);
  const tagVisibility = useTransform(scrollY, (y) => (y > 160 ? "hidden" : "visible"));

  // Lock page scroll while the full-screen mobile menu is open.
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      // 80px offset accounts for the fixed header height so it doesn't cover the section title
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      window.history.pushState(null, "", `#${id}`);
      setIsOpen(false); // Close mobile menu after clicking
    }
  };

  const navLinks = [
    { name: "About", id: "about" },
    { name: "Services", id: "services" },
    { name: "Experience", id: "experience" },
    { name: "Projects", id: "projects" },
    { name: "Skills & LeetCode", id: "skills" },
    { name: "Certificates", id: "certificates" },
    { name: "Contact", id: "contact" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-4 sm:pt-6 pointer-events-none">
      <div className="w-full flex items-center justify-between sm:justify-center px-5 sm:px-6 max-w-[1400px] mx-auto">
        {/* Desktop Nav */}
        <DrawablyCard
          stroke={INK}
          className="pointer-events-auto hidden lg:block bg-[#e8ebe6]/95 dark:bg-[#0e0f0c]/95"
        >
          <nav className="flex items-center justify-center gap-7 px-7 py-3">
            {navLinks.map((link, i) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleScroll(e, link.id)}
                className="text-[15px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer focus-visible:outline-2 outline-offset-4"
              >
                <Mono className="mr-1 text-[11px] accent-text">
                  {String(i + 1).padStart(2, "0")}
                </Mono>
                {link.name}
              </a>
            ))}
          </nav>
        </DrawablyCard>

        {/* Mobile Nav Button */}
        <div className="relative z-10 pointer-events-auto lg:hidden w-full flex items-center justify-between">
          {/* availability is real state, so it earns its single status dot */}
          <motion.a
            href="#contact"
            onClick={(e) => handleScroll(e, "contact")}
            style={{ opacity: tagOpacity, visibility: tagVisibility }}
            className={`hit focus-visible:outline-2 outline-offset-4 transition-opacity ${isOpen ? "pointer-events-none opacity-0!" : ""}`}
            aria-label="Open to work, jump to contact"
          >
            <DrawablyCard stroke={INK} className="bg-[#e8ebe6]/90 dark:bg-[#0e0f0c]/90 backdrop-blur-sm">
              <span className="flex h-9 items-center gap-2 px-3">
                <span aria-hidden className="relative flex size-2">
                  <span className="absolute inset-0 rounded-full bg-[#2ead4b] opacity-60 motion-safe:animate-ping" />
                  <span className="relative size-2 rounded-full bg-[#2ead4b]" />
                </span>
                <Mono className="text-[13px] text-foreground">open to work</Mono>
              </span>
            </DrawablyCard>
          </motion.a>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="grid size-12 place-items-center rounded-full bg-[#e8ebe6]/90 dark:bg-[#0e0f0c]/90 backdrop-blur-sm text-foreground transition-transform active:scale-95 focus-visible:outline-2 outline-offset-4"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu — full-screen numbered index takeover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto fixed inset-0 z-0 lg:hidden bg-[#e8ebe6] dark:bg-[#0e0f0c] overflow-y-auto overscroll-contain"
          >
            <nav className="paper-grid relative h-full flex flex-col justify-center px-6 sm:px-10 pt-20 pb-10">
              <Mono className="mb-4 text-sm text-muted-foreground">
                <span className="accent-text">~/rudra</span> $ ls sections/
              </Mono>
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleScroll(e, link.id)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.08 + i * 0.05,
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="block focus-visible:outline-2"
                >
                  <span className="flex items-baseline gap-4 py-3 sm:py-4">
                    <Mono className="text-sm accent-text w-6">
                      {String(i + 1).padStart(2, "0")}
                    </Mono>
                    <span className="font-heading text-[34px] sm:text-5xl leading-tight text-foreground transition-opacity active:opacity-60">
                      {link.name}
                    </span>
                  </span>
                  {i < navLinks.length - 1 && (
                    <DrawablyDivider stroke={INK_FAINT} />
                  )}
                </motion.a>
              ))}
              <Hand className="mt-8 -rotate-2 text-lg">
                tap a page to jump there
              </Hand>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
