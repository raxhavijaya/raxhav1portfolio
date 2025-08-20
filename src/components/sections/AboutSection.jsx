// src/components/sections/About.jsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { MapPin, Target, Wrench, Gauge } from "lucide-react";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandInstagram,
} from "@tabler/icons-react";

/* ===================== Data asli kamu ===================== */
const skills = {
  frontend: [
    "Next.js (App Router)",
    "Tailwind v4",
    "Motion (motion.dev)",
    "A11y",
    "State mgmt ringan",
  ],
  backend: ["Node.js", "Express", "REST API", "Auth dasar", "Caching tipis"],
  database: ["PostgreSQL (Neon/Supabase)", "Prisma ORM", "Migrations"],
  ai: ["Prompt RTCOF", "RAG mini (konten portfolio)", "Guardrails sederhana"],
};

const facts = [
  { icon: MapPin, label: "Lokasi", value: "Baleendah, Bandung (UTC+7)" },
  {
    icon: Target,
    label: "Fokus",
    value: "React/Next, Tailwind v4, Motion, REST",
  },
  { icon: Wrench, label: "Tooling", value: "VSCode, Git, Postman, Prisma" },
  { icon: Gauge, label: "Quality", value: "LCP < 2.5s • CLS < 0.1 • a11y AA" },
];

const highlights = [
  "+10 komponen UI reusable",
  "RAG mini untuk tanya-jawab portfolio",
  "CLS < 0.1 di halaman utama",
  "E2E basic via Postman collection",
];

const now = ["Interactive Portfolio", "AI Job Tracker"];
const nextUp = [
  "Case study performa & a11y",
  "Refactor komponen → design tokens",
];
const learning = ["Motion (motion.dev)", "View Transitions API"];

/* ===================== Utils untuk Skills shuffle ===================== */
// Flatten object -> array dengan kategori
const SKILLS_FLAT = [
  ...skills.frontend.map((label, i) => ({
    id: `fe-${i}`,
    label,
    cat: "Frontend",
  })),
  ...skills.backend.map((label, i) => ({
    id: `be-${i}`,
    label,
    cat: "Backend",
  })),
  ...skills.database.map((label, i) => ({
    id: `db-${i}`,
    label,
    cat: "Database",
  })),
  ...skills.ai.map((label, i) => ({ id: `ai-${i}`, label, cat: "AI" })),
];

// Shuffle pelan: geser 1 item ke posisi tetangga (1–2 langkah) biar transisinya halus
function softShuffle(prev, maxStep = 2) {
  const a = [...prev];
  if (a.length < 2) return a;
  const i = Math.floor(Math.random() * a.length);
  let delta =
    (Math.floor(Math.random() * maxStep) + 1) * (Math.random() < 0.5 ? -1 : 1);
  let j = Math.max(0, Math.min(a.length - 1, i + delta));
  if (j === i) j = Math.min(a.length - 1, i + 1); // fallback
  const [it] = a.splice(i, 1);
  a.splice(j, 0, it);
  return a;
}

// Spring lambat (biar pindah tempatnya pelan)
const springSlow = { type: "spring", damping: 32, stiffness: 120, mass: 1.1 };

export default function AboutSection() {
  const sectionRef = useRef(null);

  // ====== State untuk auto-shuffle pelan ======
  const [skillsOrder, setSkillsOrder] = useState(SKILLS_FLAT);
  const [inView, setInView] = useState(false);
  const INTERVAL_MS = 2800; // atur 2000–5000 buat rasa

  // Jalanin hanya saat section di viewport (hemat baterai/CPU)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) =>
        setInView(entry.isIntersecting && entry.intersectionRatio > 0.25),
      { threshold: [0, 0.25, 0.5, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Interval shuffle pelan (tanpa pause hover, sesuai maumu)
  useEffect(() => {
    if (!inView) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mql.matches) return; // hormati PRM
    const id = setInterval(() => {
      setSkillsOrder((prev) => softShuffle(prev));
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [inView]);

  // (opsional) kalau mau urutan awal random, uncomment:
  // useEffect(() => setSkillsOrder(prev => softShuffle(prev, prev.length)), []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative mx-auto max-w-6xl px-4 py-16 md:py-24"
    >
      {/* Glow background (dekoratif) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(60%_60%_at_50%_10%,#000,transparent)]"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_50%_0%,var(--accent)/0.25_0%,transparent_70%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-6 backdrop-blur-xl md:p-10"
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--heading)] md:text-3xl">
            About
          </h2>
          <div className="hidden gap-3 md:flex">
            <SocialLink href="https://github.com/your-username" label="GitHub">
              <IconBrandGithub size={20} aria-hidden />
            </SocialLink>
            <SocialLink
              href="https://www.linkedin.com/in/your-username"
              label="LinkedIn"
            >
              <IconBrandLinkedin size={20} aria-hidden />
            </SocialLink>
            <SocialLink
              href="https://www.instagram.com/your-username"
              label="Instagram"
            >
              <IconBrandInstagram size={20} aria-hidden />
            </SocialLink>
          </div>
        </div>

        {/* Top: Avatar (mobile-only) + Bio + Facts */}
        <div className="grid items-start gap-6 md:gap-10">
          {/* Avatar kecil khusus mobile */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative mx-auto w-24 shrink-0 md:hidden"
          >
            <div
              className="absolute -inset-1 rounded-full opacity-50 blur-xl"
              style={{
                background:
                  "radial-gradient(60% 60% at 50% 40%, var(--accent)/.35 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />
            <div className="relative rounded-full border border-[var(--border)] bg-[var(--surface-2)]/60 p-1 backdrop-blur">
              <Image
                src="/avatar.jpg" // ganti ke aset kamu
                alt="Foto Raxha"
                width={192}
                height={192}
                className="h-auto w-full rounded-full object-cover"
                priority={false}
              />
            </div>
          </motion.div>

          {/* Bio + Facts (full width di md+) */}
          <div className="space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="text-sm leading-relaxed text-[var(--fg)]/85 md:text-base"
            >
              Aku full-stack dev yang ngegas di frontend interaktif dan backend
              yang rapi. Fokus bikin UI modern, cepat, dan aksesibel—dengan
              micro-interaction yang halus dan perform. Saat ini lagi nge-build
              Interactive Portfolio + AI Job Tracker.
            </motion.p>

            <motion.ul
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="grid gap-3 sm:grid-cols-2"
            >
              {facts.map(({ icon: Icon, label, value }) => (
                <motion.li
                  key={label}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.35, ease: "easeOut" },
                    },
                  }}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 backdrop-blur"
                >
                  <span className="mt-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/60 p-2 text-[var(--fg)]/80">
                    <Icon size={16} aria-hidden />
                  </span>
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-[var(--fg)]/60">
                      {label}
                    </div>
                    <div className="text-sm text-[var(--fg)]">{value}</div>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>

        {/* ================= Skills: auto-shuffle pelan (layout/FLIP) ================= */}
        <SectionTitle title="Skills" className="mt-10" />
        <motion.ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {skillsOrder.map((s) => (
            <motion.li
              key={s.id}
              layout
              transition={{ layout: springSlow }} // fokus ke perpindahan posisi
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 text-sm text-[var(--fg)]/90 backdrop-blur"
            >
              <span className="block text-[11px] uppercase tracking-wide text-[var(--fg)]/50">
                {s.cat}
              </span>
              <span className="mt-0.5 block">{s.label}</span>
            </motion.li>
          ))}
        </motion.ul>

        {/* Highlights */}
        <SectionTitle title="Highlights" className="mt-10" />
        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-3 sm:grid-cols-2"
        >
          {highlights.map((h) => (
            <motion.li
              key={h}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.35, ease: "easeOut" },
                },
              }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 text-sm text-[var(--fg)] backdrop-blur"
            >
              {h}
            </motion.li>
          ))}
        </motion.ul>

        {/* Now / Next / Learning */}
        <SectionTitle title="Now / Next / Learning" className="mt-10" />
        <div className="grid gap-4 md:grid-cols-3">
          <ChipList title="Now" items={now} />
          <ChipList title="Next" items={nextUp} />
          <ChipList title="Learning" items={learning} />
        </div>

        {/* Social (mobile) */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="mt-2 flex gap-3 sm:ml-auto sm:mt-0 md:hidden">
            <SocialLink href="https://github.com/your-username" label="GitHub">
              <IconBrandGithub size={20} aria-hidden />
            </SocialLink>
            <SocialLink
              href="https://www.linkedin.com/in/your-username"
              label="LinkedIn"
            >
              <IconBrandLinkedin size={20} aria-hidden />
            </SocialLink>
            <SocialLink
              href="https://www.instagram.com/your-username"
              label="Instagram"
            >
              <IconBrandInstagram size={20} aria-hidden />
            </SocialLink>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* -------------------------- Small components -------------------------- */

function SectionTitle({ title, className = "" }) {
  return (
    <motion.h3
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`text-lg font-semibold tracking-tight text-[var(--heading)] ${className}`}
    >
      {title}
    </motion.h3>
  );
}

function ChipList({ title, items }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-4 backdrop-blur">
      <div className="mb-3 text-sm font-medium text-[var(--fg)]/90">
        {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <span
            key={it}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)]/70 px-3 py-1 text-xs text-[var(--fg)]/85"
          >
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

function SocialLink({ href, label, children }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-2 text-[var(--fg)]/80 backdrop-blur transition hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      rel="noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}
