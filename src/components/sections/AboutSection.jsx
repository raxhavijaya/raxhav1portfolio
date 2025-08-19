const chips = [
  "React/Next.js",
  "Tailwind v4",
  "Node.js",
  "Postgres + Prisma",
  "Supabase/Neon",
  "AI/RAG mini",
];

const AboutSection = () => {
  return (
    <section className="py-16 md:py-20">
      <div className="grid gap-8 md:grid-cols-[320px,1fr] items-center">
        {/* Dummy avatar box (ganti nanti dengan <Image /> kalau foto sudah ada) */}
        <div className="justify-self-center md:justify-self-start">
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden ring-2 ring-[var(--border)] shadow-[var(--shadow-soft)] bg-[var(--surface-2)] flex items-center justify-center">
            <span className="text-sm text-[var(--muted)]">No Image</span>
          </div>
        </div>

        {/* Bio */}
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--heading)]">
            About Me
          </h2>
          <p className="mt-3 text-[var(--muted)] leading-relaxed">
            Halo, gue Raxha — Full Stack Developer & AI tinkerer yang doyan
            bikin interface interaktif dan sistem yang solid. Fokus gue:
            <span className="font-medium"> Next.js</span>,{" "}
            <span className="font-medium">Tailwind v4</span>, database
            <span className="font-medium"> Postgres</span>, plus bumbu{" "}
            <span className="font-medium">AI (RAG mini)</span> buat pengalaman
            yang makin pintar tapi tetap cepat dan rapi.
          </p>

          {/* Chips */}
          <div className="mt-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c}
                className="px-2.5 py-1.5 rounded-[10px] text-xs border border-[var(--border)] bg-[var(--surface-2)]"
              >
                {c}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/projects"
              className="btn-accent px-4 py-2 text-sm font-medium"
            >
              View Projects
            </a>
            <a
              href="/contact"
              className="px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] hover:opacity-90 transition"
            >
              Contact Me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
