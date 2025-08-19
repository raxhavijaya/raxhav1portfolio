"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ThemeToggle from "../ui/ThemeToggle";
import { Home, UserRound, FolderKanban, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const ITEMS = [
  { id: "home", label: "Home", href: "#home", icon: Home },
  { id: "about", label: "About", href: "#about", icon: UserRound },
  { id: "projects", label: "Projects", href: "#projects", icon: FolderKanban },
  { id: "contact", label: "Contact", href: "#contact", icon: Mail },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// Smooth scroll + update hash + pindah fokus (A11y)
function prefersReduced() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollToSection(href) {
  if (!href?.startsWith("#")) return;
  const id = href.slice(1);
  const el = document.getElementById(id);
  if (!el) return;

  el.scrollIntoView({
    behavior: prefersReduced() ? "auto" : "smooth",
    block: "start",
  });

  const url = new URL(window.location.href);
  url.hash = id;
  history.replaceState(null, "", url);

  const prev = el.getAttribute("tabindex");
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  setTimeout(() => {
    if (prev === null) el.removeAttribute("tabindex");
    else el.setAttribute("tabindex", prev);
  }, 0);
}

export default function Navbar() {
  const [activeId, setActiveId] = useState("");
  const [elevate, setElevate] = useState(false);
  const [widthPx, setWidthPx] = useState(null);
  const rafRef = useRef(0);
  const reduce = useReducedMotion();

  // Desktop shrink on scroll
  useEffect(() => {
    const MAX_SCROLL = 900;
    const MIN_W = 840;

    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        const sc = window.scrollY || 0;
        setElevate(sc > 4);
        if (window.innerWidth >= 1024) {
          const maxW = Math.floor(window.innerWidth * 0.92);
          const p = clamp(sc / MAX_SCROLL, 0, 1);
          const ease = 1 - Math.pow(1 - p, 4);
          const w = Math.max(MIN_W, Math.round(maxW - (maxW - MIN_W) * ease));
          setWidthPx(w);
        } else {
          setWidthPx(null);
        }
        rafRef.current = 0;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Highlight aktif (IntersectionObserver) + fallback hash
  useEffect(() => {
    const ids = ITEMS.map((i) => i.id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        let top = null; // { id, ratio }
        for (const en of entries) {
          if (en.isIntersecting) {
            const id = en.target.id;
            const ratio = en.intersectionRatio;
            if (!top || ratio > top.ratio) top = { id, ratio };
          }
        }
        if (top) setActiveId(top.id);
      },
      { threshold: [0.4, 0.6, 0.75], rootMargin: "-20% 0% -60% 0%" }
    );

    sections.forEach((s) => io.observe(s));

    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash?.startsWith("#")) {
      const el = document.getElementById(hash.slice(1));
      if (el) setActiveId(el.id);
    }

    return () => io.disconnect();
  }, []);

  const onAnchorClick = (e, href) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollToSection(href);
  };

  const isActive = (href) => href.startsWith("#") && activeId === href.slice(1);
  const desktopWidthStyle = useMemo(
    () => (widthPx ? { width: `${widthPx}px` } : undefined),
    [widthPx]
  );

  // Transition untuk shared layout highlight
  const spring = reduce
    ? { duration: 0.12 }
    : { type: "spring", stiffness: 520, damping: 38, mass: 0.28 };

  return (
    <>
      {/* Desktop navbar */}
      <header className="hidden lg:flex fixed top-3 left-0 right-0 z-[1000] justify-center pt-[env(safe-area-inset-top)]">
        <nav
          className={[
            "bg-[var(--surface)]/80 border border-[var(--border)]",
            "backdrop-blur-sm rounded-full transition-all duration-500 ease-in-out",
            elevate ? "shadow-[var(--shadow-soft)]" : "shadow-none",
            "w-[92%]",
          ].join(" ")}
          style={desktopWidthStyle}
          aria-label="Primary"
        >
          <div className="flex items-center justify-between h-16 px-2 md:px-4 lg:px-6">
            <Link
              href="/"
              className="text-[var(--heading)] text-lg font-extrabold tracking-wide hover:text-[var(--accent)] transition-colors px-4"
            >
              Raxha
            </Link>

            <ul className="relative flex items-center gap-1 md:gap-2 px-1">
              {ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      onClick={(e) => onAnchorClick(e, item.href)}
                      aria-current={active ? "page" : undefined}
                      data-active={active ? "true" : "false"}
                      className="relative inline-flex h-10 items-center px-3 md:px-4 rounded-full font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      {/* Animated Pill (render hanya di item aktif) */}
                      {active && (
                        <motion.span
                          layoutId="nav-pill"
                          transition={spring}
                          className="absolute inset-0 rounded-full bg-[var(--surface-2)] border border-[var(--border)] shadow-[var(--shadow-soft)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={[
                          "relative z-[1]",
                          active
                            ? "text-[var(--heading)]"
                            : "text-[var(--fg)] hover:text-[var(--heading)]",
                        ].join(" ")}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="px-2">
              <ThemeToggle />
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile bottom bar (icon-only + animated bar) */}
      <nav
        className="lg:hidden fixed left-2 right-2 z-[1000]"
        aria-label="Bottom navigation"
        style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="bg-[var(--surface)]/90 border border-[var(--border)] rounded-2xl backdrop-blur-sm shadow-[var(--shadow-soft)] px-2 py-1">
          <ul className="relative grid grid-cols-4 gap-1">
            {ITEMS.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href} className="list-none relative">
                  <Link
                    href={item.href}
                    onClick={(e) => onAnchorClick(e, item.href)}
                    aria-label={item.label}
                    aria-current={active ? "true" : undefined}
                    data-active={active ? "true" : "false"}
                    className={[
                      "relative flex items-center justify-center h-12 rounded-xl transition",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                      "active:scale-[0.98]",
                      active
                        ? "text-[var(--accent)] bg-[var(--surface-2)] border border-[var(--border)]"
                        : "text-[var(--fg)] hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70",
                    ].join(" ")}
                  >
                    <Icon
                      size={22}
                      strokeWidth={active ? 2.5 : 2}
                      className={[
                        "transition-transform",
                        active ? "scale-100" : "scale-95",
                      ].join(" ")}
                      aria-hidden="true"
                    />

                    {/* Animated Icon Bar (render di item aktif) */}
                    {active && (
                      <motion.span
                        layoutId="tab-bar"
                        transition={spring}
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-8 rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}

                    <span className="sr-only">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Spacers */}
      <div className="lg:h-28 h-6" />
      <div
        className="lg:hidden"
        style={{
          height: "calc(3.75rem + max(0.5rem, env(safe-area-inset-bottom)))",
        }}
      />
    </>
  );
}
