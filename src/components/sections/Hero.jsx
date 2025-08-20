/* eslint-disable react/no-unknown-property */
"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import ThemeToggle from "../ui/ThemeToggle";

/* Motion (Framer Motion baru) */
import { motion, MotionConfig, useReducedMotion } from "motion/react";

/* GSAP */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/* Icons */
import {
  ArrowRight,
  Mail,
  ChevronDown,
  Moon,
  Sun,
} from "lucide-react";

/* Register plugin modern */
gsap.registerPlugin(ScrollTrigger);

/* Data */
const TECHNOLOGIES = [
  { key: "react", label: "React" },
  { key: "next", label: "Next.js" },
  { key: "tailwindcss", label: "Tailwind CSS" },
  { key: "typescript", label: "TypeScript" },
  { key: "nodejs", label: "Node.js" },
  { key: "supabase", label: "Supabase" },
  { key: "mysql", label: "MySQL" },
  { key: "git", label: "Git" },
];

const stats = [
  { label: "Years", value: "4+", sub: "Experience" },
  { label: "Projects", value: "20+", sub: "Shipped" },
  { label: "OSS", value: "1.2k", sub: "Stars" },
];

/* Motion variants */
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const fadeUpV = {
  hidden: (c = { y: 12, d: 0.6 }) => ({ opacity: 0, y: c.y }),
  show: (c = { y: 12, d: 0.6 }) => ({
    opacity: 1,
    y: 0,
    transition: { duration: c.d, ease: [0.16, 1, 0.3, 1] },
  }),
};

/* Lazy-load 3D (SSR aman) */
const LanyardCanvas = dynamic(
  () => import("../3d/LanyardCanvas").then((m) => m.default),
  {
    ssr: false,
    loading: () => <div className="h-[360px] md:h-[420px] lg:h-[480px]" />,
  }
);

/* Theme Toggle kecil khusus mobile */
function ThemeToggleMobile() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const ls =
      typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    const initial = ls || (prefersDark ? "dark" : "light");
    document.documentElement.dataset.theme = initial;
    setTheme(initial);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <button
      onClick={toggle}
      className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/60 text-[var(--fg)]/85 backdrop-blur hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 hover:shadow-[var(--shadow-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun size={16} aria-hidden />
      ) : (
        <Moon size={16} aria-hidden />
      )}
    </button>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const ctasRef = useRef(null);
  const [physicsEnabled, setPhysicsEnabled] = useState(true);

  /* Render 3D hanya di md+ (benar-benar tidak di-mount di mobile) */
  const [isMdUp, setIsMdUp] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsMdUp(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  /* Smooth anchor + a11y */
  const onAnchorClick = useCallback(
    (e, href) => {
      if (!href?.startsWith("#")) return;
      e.preventDefault();
      const id = href.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
      const url = new URL(window.location.href);
      url.hash = id;
      history.replaceState(null, "", url);
      const prev = el.getAttribute("tabindex");
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      setTimeout(
        () =>
          prev === null
            ? el.removeAttribute("tabindex")
            : el.setAttribute("tabindex", prev),
        0
      );
    },
    [reduce]
  );

  /* GSAP: glow parallax + magnetic CTA (lite) – options object up-to-date */
  useGSAP(
    () => {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
        return;

      // glow breathing + parallax
      if (glowRef.current) {
        gsap.to(glowRef.current, {
          scale: 1.05,
          y: 10,
          duration: 10,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to(glowRef.current, {
          yPercent: 6,
          xPercent: -2,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }

      // physics toggle (hidup saat section terlihat)
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: ({ isActive }) => setPhysicsEnabled(isActive),
      });

      // Magnetic CTA (lite, non-touch only)
      const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (!coarse && ctasRef.current) {
        const onMove = (e) => {
          const a = e.target.closest("[data-cta]");
          if (!a) return;
          const r = a.getBoundingClientRect();
          const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
          gsap.to(a, { x: dx, y: dy, duration: 0.18, ease: "power3.out" });
          const icon = a.querySelector("svg");
          if (icon)
            gsap.to(icon, {
              rotation: dx * 0.5,
              duration: 0.18,
              ease: "power3.out",
            });
        };
        const onLeave = () => {
          ctasRef.current?.querySelectorAll("[data-cta]").forEach((a) => {
            gsap.to(a, { x: 0, y: 0, duration: 0.18 });
            const icon = a.querySelector("svg");
            if (icon) gsap.to(icon, { rotation: 0, duration: 0.18 });
          });
        };
        ctasRef.current.addEventListener("mousemove", onMove);
        ctasRef.current.addEventListener("mouseleave", onLeave);
        return () => {
          ctasRef.current?.removeEventListener("mousemove", onMove);
          ctasRef.current?.removeEventListener("mouseleave", onLeave);
        };
      }
    },
    { scope: heroRef, revertOnUpdate: true }
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        ref={heroRef}
        className="section-anchor relative min-h-svh scroll-mt-24 lg:scroll-mt-32 pt-[calc(64px+env(safe-area-inset-top))] py-8 md:py-10 lg:py-14 overflow-hidden"
        aria-label="Hero"
      >
        {/* Top-right toggle (mobile only) */}
        <div className="md:hidden absolute inset-x-0 top-2 flex justify-end px-4 z-40">
          <ThemeToggle />
        </div>
        {/* Background gradient & glow (gooey-soft, mobile-safe) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div
            ref={glowRef}
            className="hero-glow absolute left-1/2 top-[-10%] h-[60vmax] w-[60vmax] -translate-x-1/2 rounded-full
                       blur-md sm:blur-2xl lg:blur-3xl opacity-15 sm:opacity-30
                       [-webkit-mask-image:radial-gradient(closest-side,black_62%,transparent_82%)]
                       [mask-image:radial-gradient(closest-side,black_62%,transparent_82%)]"
            style={{
              background:
                "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 35%, transparent), transparent 70%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.24] hidden sm:block"
            style={{
              background:
                "linear-gradient(135deg, color-mix(in oklab, var(--surface) 70%, transparent) 0%, transparent 35%, transparent 65%, color-mix(in oklab, var(--surface) 70%, transparent) 100%)",
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-12 items-center gap-6 lg:gap-10">
            {/* LEFT: Motion + content */}
            <motion.div
              className="col-span-12 lg:col-span-7"
              variants={containerV}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-18% 0% -20% 0%" }}
            >
              <motion.div
                variants={fadeUpV}
                custom={{ y: 18, d: 0.7 }}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5 text-xs text-[var(--fg)]/80 backdrop-blur"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                Available for freelance / remote
              </motion.div>

              <motion.h1
                variants={fadeUpV}
                custom={{ y: 20, d: 0.85 }}
                className="mt-4 text-[color:var(--heading)] font-extrabold leading-tight tracking-[-0.02em] [text-wrap:balance] text-[clamp(1.75rem,6vw,3.75rem)]"
              >
                Raxha — Full-Stack React & AI Engineer
              </motion.h1>

              <motion.p
                variants={fadeUpV}
                custom={{ y: 14, d: 0.7 }}
                className="mt-4 md:mt-5 max-w-prose text-[clamp(0.95rem,2.8vw,1.125rem)] text-[var(--fg)]/85"
              >
                I craft fast, accessible interfaces with Next.js + Tailwind,
                wired to real data and AI tooling. Shipping clean, modern
                products with a sprinkle of micro-interactions.
              </motion.p>

              {/* CTAs (mobile full-width, magnetic lite) */}
              <motion.div
                variants={fadeUpV}
                custom={{ y: 12, d: 0.6 }}
                className="mt-6 flex flex-col sm:flex-row gap-3 w-full [&>a]:w-full sm:[&>a]:w-auto"
                ref={ctasRef}
              >
                <Link
                  href="#projects"
                  data-cta
                  onClick={(e) => onAnchorClick(e, "#projects")}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-5 py-3 text-[var(--heading)] hover:shadow-[var(--shadow-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.98]"
                >
                  View Projects <ArrowRight size={18} aria-hidden />
                </Link>
                <Link
                  href="#contact"
                  data-cta
                  onClick={(e) => onAnchorClick(e, "#contact")}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-[var(--fg)] hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.98]"
                >
                  Contact Me <Mail size={18} aria-hidden />
                </Link>
              </motion.div>

              {/* Stats: chips (mobile) + grid (md+) */}
              <motion.div variants={fadeUpV} custom={{ y: 10, d: 0.55 }}>
                {/* Mobile: swipeable chips */}
                <div className="mt-7 md:hidden relative">
                  <ul
                    role="list"
                    aria-label="Key stats (swipe)"
                    className="no-scrollbar -mx-2 px-2 flex gap-3 overflow-x-auto snap-x snap-mandatory touch-pan-x [overscroll-behavior-x:contain] [scroll-padding:0.5rem] [scroll-snap-stop:always]"
                  >
                    {stats.map((s) => (
                      <li key={s.sub} className="snap-start shrink-0">
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-3 backdrop-blur-sm shadow-[var(--shadow-soft)]">
                          <div className="text-xl font-bold text-[var(--heading)] leading-none">
                            {s.value}
                          </div>
                          <div className="mt-1 text-[11px] text-[var(--fg)]/70">
                            {s.sub}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                {/* md+: compact grid */}
                <div className="mt-7 hidden md:grid grid-cols-3 gap-3 max-w-lg">
                  {stats.map((s) => (
                    <div
                      key={s.sub}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-3 backdrop-blur-sm"
                    >
                      <div className="text-2xl font-bold text-[var(--heading)] leading-none">
                        {s.value}
                      </div>
                      <div className="mt-1 text-xs text-[var(--fg)]/70">
                        {s.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            {/* RIGHT: 3D (hidden di mobile, benar-benar tidak di-mount) */}
            <div className="col-span-12 lg:col-span-5">
              {isMdUp && (
                <div className="relative mx-auto w-full max-w-[520px] overflow-hidden">
                  <div
                    aria-hidden
                    className="absolute inset-0 -z-10 blur-2xl opacity-40"
                    style={{
                      background:
                        "radial-gradient(60% 60% at 50% 40%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 70%)",
                    }}
                  />
                  <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]/40 backdrop-blur-md shadow-[var(--shadow-soft)]">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-40 hidden md:block"
                      style={{
                        background:
                          "repeating-linear-gradient(135deg, color-mix(in oklab, var(--surface-2) 35%, transparent), color-mix(in oklab, var(--surface-2) 35%, transparent) 2px, transparent 2px, transparent 10px)",
                      }}
                    />
                    <div className="relative h-[360px] md:h-[420px] lg:h-[480px]">
                      <LanyardCanvas
                        camPos={[0, 0, 14]}
                        fov={18}
                        physicsEnabled={physicsEnabled}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Scroll cue */}
          <div className="mt-10 flex justify-center">
            <Link
              href="#about"
              onClick={(e) => onAnchorClick(e, "#about")}
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-2.5 text-xs text-[var(--fg)]/80 backdrop-blur hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] min-h-11"
            >
              <ChevronDown
                className="transition-transform group-hover:translate-y-0.5"
                size={16}
                aria-hidden
              />
              Scroll to About
            </Link>
          </div>
        </div>
      </section>

      {/* Stack strip (ticker refined desktop, chips mobile) */}
      <section
        aria-label="Technology stack"
        className="relative overflow-x-hidden border-t border-[var(--border)] py-8"
      >
        {/* Mask gradient desktop */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--bg)] to-transparent z-20 hidden md:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--bg)] to-transparent z-20 hidden md:block" />

        {/* Desktop: ticker jalan */}
        <div
          aria-hidden
          className="hidden md:flex animate-ticker gap-12 md:gap-20 w-max px-2"
        >
          {[...TECHNOLOGIES, ...TECHNOLOGIES].map((t, i) => (
            <div
              key={`${t.key}-${i}`}
              className="flex items-center gap-2 transition-transform duration-300"
            >
              <img
                src={`/svg/${t.key}.svg`}
                alt=""
                aria-hidden
                className="h-6 w-6 object-contain opacity-80"
                width={24}
                height={24}
                loading="lazy"
                decoding="async"
                draggable="false"
              />
              <span className="text-base font-medium text-[var(--fg)]">
                {t.label}
              </span>
            </div>
          ))}
        </div>

        {/* Mobile: swipeable chips */}
        <div className="md:hidden relative">
          <ul
            role="list"
            aria-label="Technology stack (swipe)"
            className="no-scrollbar -mx-2 px-2 flex gap-3 overflow-x-auto snap-x snap-mandatory touch-pan-x [overscroll-behavior-x:contain] [scroll-padding:0.5rem] [scroll-snap-stop:always]"
          >
            {TECHNOLOGIES.map((t) => (
              <li key={t.key} className="snap-start shrink-0">
                <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5">
                  <img
                    src={`/svg/${t.key}.svg`}
                    alt=""
                    aria-hidden
                    className="h-5 w-5 object-contain opacity-80"
                    width={20}
                    height={20}
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                  />
                  <span className="text-sm text-[var(--fg)]">{t.label}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </MotionConfig>
  );
}
