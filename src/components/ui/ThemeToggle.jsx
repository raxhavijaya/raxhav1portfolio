"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => setMounted(true), []);
  const isDark = resolvedTheme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  // Aktifkan kelas khusus biar transisi warna jalan halus HANYA saat user toggle
  const withThemeTransition = (fn) => {
    const root = document.documentElement;
    root.classList.add("theme-transitioning");
    requestAnimationFrame(() => {
      fn();
      window.setTimeout(() => {
        root.classList.remove("theme-transitioning");
      }, 260); // match durasi CSS
    });
  };

  // Placeholder saat belum mounted (hindari CLS & mismatch)
  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        aria-pressed="false"
        className="h-10 w-10 inline-grid place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]/70"
      >
        <span className="block h-[22px] w-[22px]" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Switch theme to ${nextTheme}`}
      aria-pressed={isDark}
      title="Toggle theme"
      onClick={() => withThemeTransition(() => setTheme(nextTheme))}
      className={[
        "h-10 w-10 inline-grid place-items-center rounded-full",
        "border border-[var(--border)] bg-[var(--surface)]",
        "text-[var(--fg)] hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]",
        "active:scale-[0.98] transition-colors",
      ].join(" ")}
    >
      {/* Icon crossfade/rotate kecil; hormati reduced motion */}
      <span className="relative block h-[22px] w-[22px]" aria-hidden="true">
        <motion.span
          key="sun"
          initial={false}
          animate={{
            opacity: isDark ? 0 : 1,
            rotate: reduce ? 0 : isDark ? -10 : 0,
            scale: isDark ? 0.9 : 1,
          }}
          transition={
            reduce
              ? { duration: 0.1 }
              : { type: "spring", stiffness: 500, damping: 35, mass: 0.25 }
          }
          className="absolute inset-0 grid place-items-center"
          style={{ willChange: "opacity, transform" }}
        >
          <Sun size={22} />
        </motion.span>

        <motion.span
          key="moon"
          initial={false}
          animate={{
            opacity: isDark ? 1 : 0,
            rotate: reduce ? 0 : isDark ? 0 : 10,
            scale: isDark ? 1 : 0.9,
          }}
          transition={
            reduce
              ? { duration: 0.1 }
              : { type: "spring", stiffness: 500, damping: 35, mass: 0.25 }
          }
          className="absolute inset-0 grid place-items-center"
          style={{ willChange: "opacity, transform" }}
        >
          <Moon size={22} />
        </motion.span>
      </span>

      <span className="sr-only">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
