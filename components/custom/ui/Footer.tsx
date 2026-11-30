"use client";

import { useMsg } from "@/hooks";
import { FadeIn } from "./FadeIn";
import {
  DrawablyButton,
  DrawablyCircle,
  DrawablyDivider,
  DrawablyInput,
  DrawablyTextarea,
} from "drawably/react";
import { ACCENT, Hand, INK, INK_FAINT, Mono, SectionHeader } from "./Sketch";
import { sectionCopy } from "@/lib/section-copy";
import {
  Github,
  Linkedin,
  Mail,
  Send,
  Moon,
  Sun,
  Monitor,
  Twitter,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

export const Footer = () => {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { sendMessage: send } = useMsg();

  const sendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await send(email, message);
      toast.success("Message sent successfully!");
      setEmail("");
      setMessage("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const socials = [
    { href: "https://github.com/pandarudra", label: "GitHub", Icon: Github },
    {
      href: "https://www.linkedin.com/in/rudra826/",
      label: "LinkedIn",
      Icon: Linkedin,
    },
    { href: "mailto:rudrapanda8206@gmail.com", label: "Email", Icon: Mail },
    { href: "https://x.com/rudra_826", label: "X", Icon: Twitter },
  ];
  const themes = [
    { value: "light", label: "Light Theme", Icon: Sun },
    { value: "dark", label: "Dark Theme", Icon: Moon },
    { value: "system", label: "System Theme", Icon: Monitor },
  ];

  return (
    <footer
      id="contact"
      className="relative pt-12 sm:pt-28 pb-24 sm:pb-14 px-5 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          index="10"
          file="contact.sh"
          title="Let's connect"
          note="inbox is open"
          copy={sectionCopy.contact}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* LEFT: contact form */}
          <FadeIn className="lg:col-span-7">
            <p className="text-muted-foreground mb-6 sm:mb-8 max-w-lg text-base sm:text-xl leading-relaxed">
              I&apos;m always open to discussing full-stack engineering roles,
              open-source initiatives, or contract projects. Drop me a line!
            </p>

            <form
              className="flex flex-col gap-5 sm:gap-6 max-w-xl"
              onSubmit={sendMessage}
            >
              <label className="flex flex-col gap-2">
                <Mono className="text-sm text-muted-foreground">--from</Mono>
                <DrawablyInput
                  stroke={INK}
                  type="email"
                  name="email"
                  placeholder="you@somewhere.dev"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="text-lg text-foreground"
                />
              </label>

              <label className="flex flex-col gap-2">
                <Mono className="text-sm text-muted-foreground">--message</Mono>
                <DrawablyTextarea
                  stroke={INK}
                  name="message"
                  placeholder="What are we building?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={4}
                  className="text-lg text-foreground"
                />
              </label>

              <DrawablyButton
                type="submit"
                variant="solid"
                stroke={ACCENT}
                fill={ACCENT}
                paper="var(--ap-fg)"
                state={isSubmitting ? "loading" : "idle"}
                disabled={isSubmitting}
                className="self-start font-sans text-base font-bold"
              >
                <span className="inline-flex items-center gap-3 px-4 py-2">
                  {isSubmitting ? "Sending…" : "Send message"}
                  <Send className="size-4" />
                </span>
              </DrawablyButton>
            </form>
          </FadeIn>

          {/* RIGHT: socials + theme */}
          <div className="lg:col-span-5 flex flex-col gap-8 sm:gap-12 lg:pl-8">
            <FadeIn delay={0.15}>
              <Mono className="block text-sm text-muted-foreground mb-5">
                {"// elsewhere"}
              </Mono>
              <ul className="grid grid-cols-4 justify-items-center max-w-[300px] sm:flex sm:flex-wrap sm:max-w-none gap-y-4 sm:gap-x-8">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="group inline-flex text-foreground transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 outline-offset-4"
                    >
                      <DrawablyCircle
                        stroke={INK}
                        className="inline-flex size-12 items-center justify-center group-hover:accent-text"
                      >
                        <Icon className="size-6" />
                      </DrawablyCircle>
                      <span className="sr-only">{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <Hand className="hidden sm:inline-block mt-4 -rotate-2 text-base">
                DMs work too
              </Hand>
            </FadeIn>

            <FadeIn delay={0.25}>
              <Mono className="block text-sm text-muted-foreground mb-5">
                {"// theme"}
              </Mono>
              {mounted && (
                <div
                  className="flex items-center gap-2"
                  role="group"
                  aria-label="Theme"
                >
                  {themes.map(({ value, label, Icon }) => {
                    const on = theme === value;
                    const btn =
                      "inline-flex size-12 items-center justify-center transition-colors focus-visible:outline-2";
                    return (
                      <button
                        key={value}
                        onClick={() => setTheme(value)}
                        aria-label={label}
                        aria-pressed={on}
                        className={`${btn} ${on ? "accent-text" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        {on ? (
                          <DrawablyCircle
                            key={value}
                            stroke={ACCENT}
                            className="inline-flex size-11 items-center justify-center"
                          >
                            <Icon className="size-5" />
                          </DrawablyCircle>
                        ) : (
                          <Icon className="size-5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </FadeIn>
          </div>
        </div>

        <DrawablyDivider stroke={INK_FAINT} className="mt-12 sm:mt-24 mb-5" />
        <div className="flex flex-col sm:flex-row justify-between gap-1.5 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
          <Mono>© {new Date().getFullYear()} Rudramadhab Panda</Mono>
          <Mono>built by hand, rendered by Next.js</Mono>
        </div>
      </div>
    </footer>
  );
};
