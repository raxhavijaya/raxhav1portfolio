const skills = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind v4",
  "Node.js",
  "Express",
  "PostgreSQL",
  "Prisma",
  "Supabase/Neon",
  "Git/GitHub",
];

const SkillsSection = () => {
  return (
    <section className="py-16 md:py-20">
      <div className="text-center mb-8 md:mb-10">
        <h2 className="text-2xl md:3xl font-bold text-[var(--heading)]">
          Skills & Tech Stack
        </h2>
        <p className="mt-2 text-sm md:text-base text-[var(--muted)]">
          Tools yang paling sering kupakai untuk bangun produk cepat & rapi.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
        {skills.map((s) => (
          <div
            key={s}
            className="card-surface px-3 py-2 md:px-4 md:py-3 flex items-center justify-center text-sm md:text-base
                       hover:opacity-95 transition"
          >
            <span className="font-medium">{s}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="card-surface p-4 text-center">
          <p className="text-2xl font-bold text-[var(--heading)]">3+</p>
          <p className="text-xs text-[var(--muted)]">Years Coding</p>
        </div>
        <div className="card-surface p-4 text-center">
          <p className="text-2xl font-bold text-[var(--heading)]">20+</p>
          <p className="text-xs text-[var(--muted)]">Projects</p>
        </div>
        <div className="card-surface p-4 text-center hidden sm:block">
          <p className="text-2xl font-bold text-[var(--heading)]">∞</p>
          <p className="text-xs text-[var(--muted)]">Curiosity</p>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
