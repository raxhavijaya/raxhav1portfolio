"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ThemeToggle from "../ui/ThemeToggle";
import { Home, UserRound, FolderKanban, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

const ITEMS = [
  { id: "home", label: "Home", href: "#home", icon: Home },
  { id: "about", label: "About", href: "#about", icon: UserRound },
  { id: "projects", label: "Projects", href: "#projects", icon: FolderKanban },
  { id: "contact", label: "Contact", href: "#contact", icon: Mail },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const SHRINK_BP = 1024;
const MAX_SCROLL = 800;
const MIN_W = 840;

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

  const smoother = ScrollSmoother?.get?.();
  if (smoother) {
    smoother.scrollTo(el, true);
  } else {
    el.scrollIntoView({
      behavior: prefersReduced() ? "auto" : "smooth",
      block: "start",
    });
  }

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
  const [compact, setCompact] = useState(false);
  const [widthPx, setWidthPx] = useState(null);
  const rafRef = useRef(0);
  const reduce = useReducedMotion();

  // shrink-on-scroll + set --nav-offset
  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        const sc = window.scrollY || 0;
        setElevate(sc > 0);

        const isCompact = sc > 120;
        setCompact(isCompact);

        // update CSS var untuk anchor offset
        const isDesktop = window.innerWidth >= 1024;
        const offset = isDesktop ? (isCompact ? 80 : 88) : 0;
        document.documentElement.style.setProperty(
          "--nav-offset",
          `${offset}px`
        );

        if (window.innerWidth >= SHRINK_BP) {
          if (sc <= 0) {
            setWidthPx(null);
          } else {
            const maxW = Math.floor(window.innerWidth * 0.8);
            const p = clamp(sc / MAX_SCROLL, 0, 1);
            const ease = 1 - Math.pow(1 - p, 4);
            const w = Math.max(MIN_W, Math.round(maxW - (maxW - MIN_W) * ease));
            setWidthPx(w);
          }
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

  // ScrollSpy pakai GSAP ScrollTrigger (sinkron dengan Smoother)
  useEffect(() => {
    let triggers = [];
    let killed = false;

    const init = async () => {
      try {
        const { gsap } = await import("gsap");
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");
        gsap.registerPlugin(ScrollTrigger);

        triggers = ITEMS.map(({ id }) =>
          ScrollTrigger.create({
            trigger: `#${id}`,
            start: "top center",
            end: "bottom center",
            onEnter: () => !killed && setActiveId(id),
            onEnterBack: () => !killed && setActiveId(id),
          })
        );

        // set awal (kalau load di tengah/ada hash)
        const PICK_Y = Math.round(window.innerHeight * 0.35);
        const hash = window.location.hash?.slice(1);
        if (hash && ITEMS.some((i) => i.id === hash)) {
          setActiveId(hash);
        } else {
          for (const { id } of ITEMS) {
            const el = document.getElementById(id);
            if (!el) continue;
            const r = el.getBoundingClientRect();
            if (r.top <= PICK_Y && r.bottom >= PICK_Y) {
              setActiveId(id);
              break;
            }
          }
        }

        ScrollTrigger.refresh();
      } catch (e) {
        console.warn("ScrollTrigger init failed:", e);
      }
    };

    init();
    return () => {
      killed = true;
      if (triggers.length) triggers.forEach((t) => t.kill());
    };
  }, []);

  const onAnchorClick = (e, href) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollToSection(href);
  };

  const isActive = (href) => href.startsWith("#") && activeId === href.slice(1);

  const desktopWidthStyle = useMemo(
    () => (widthPx ? { width: `${widthPx}px` } : { width: "80vw" }),
    [widthPx]
  );

  const spring = reduce
    ? { duration: 0.12 }
    : { type: "spring", stiffness: 520, damping: 38, mass: 0.28 };

  return (
    <>
      {/* Desktop navbar */}
      <header className="hidden lg:block fixed top-6 left-1/2 -translate-x-1/2 z-[1000] pt-[env(safe-area-inset-top)]">
        <nav
          id="main-nav"
          className={[
            "bg-[var(--surface)]/80 border border-[var(--border)]",
            "backdrop-blur-sm rounded-full",
            "transition-[width,background-color,border-color,box-shadow] duration-500 ease-in-out will-change-[width]",
            elevate ? "shadow-[var(--shadow-soft)]" : "shadow-none",
          ].join(" ")}
          style={desktopWidthStyle}
          aria-label="Primary"
        >
          <div
            className={[
              "flex items-center justify-between",
              compact ? "h-14 px-3 lg:px-5" : "h-16 px-4 lg:px-6",
              "transition-[height,padding] duration-300",
            ].join(" ")}
          >
            <Link
              href="/"
              className={[
                "text-[var(--heading)] font-extrabold tracking-wide hover:text-[var(--accent)] transition-colors",
                compact ? "text-base" : "text-lg",
              ].join(" ")}
            >
              Raxha
            </Link>

            <ul
              className={[
                "relative flex items-center",
                compact ? "gap-1" : "gap-2",
                "px-1",
              ].join(" ")}
            >
              {ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      onClick={(e) => onAnchorClick(e, item.href)}
                      aria-current={active ? "page" : undefined}
                      data-active={active ? "true" : "false"}
                      className={[
                        "relative inline-flex items-center rounded-full font-medium transition-colors",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                        compact ? "h-9 px-3" : "h-10 px-4",
                      ].join(" ")}
                    >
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

      {/* Mobile bottom bar */}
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
                    aria-current={active ? "page" : undefined}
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
      
    </>
  );
}
