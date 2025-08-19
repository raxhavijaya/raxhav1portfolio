import Link from "next/link";

const featured = [
  {
    slug: "project-1",
    title: "AI Job Tracker",
    stack: ["Next.js", "Tailwind", "Postgres", "OpenAI"],
    summary: "Track lowongan, auto-parsing JD, dan rekomendasi CV dengan AI.",
  },
  {
    slug: "project-2",
    title: "Interactive 3D Portfolio",
    stack: ["Next.js", "R3F", "Framer Motion"],
    summary: "Portfolio high-end dengan micro-interactions & animasi halus.",
  },
];

const ProjectsHighlights = () => {
  return (
    <section className="py-16 md:py-20">
      <div className="mb-8 md:mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-[var(--heading)]">
          Featured Projects
        </h2>
        <p className="mt-2 text-sm md:text-base text-[var(--muted)]">
          Beberapa karya yang paling ramai dipakai dan fun buat dibangun.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 md:gap-8">
        {featured.map((p) => (
          <div key={p.slug} className="card-surface overflow-hidden">
            {/* Dummy preview box (ganti nanti dengan <Image /> kalau gambar sudah ada) */}
            <div className="relative aspect-[16/9] bg-[var(--surface-2)] border-b border-[var(--border)] flex items-center justify-center">
              <span className="text-sm text-[var(--muted)]">No Image</span>
            </div>

            <div className="p-5 md:p-6">
              <h3 className="text-lg md:text-xl font-semibold text-[var(--heading)]">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{p.summary}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {p.stack.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-1 rounded-[10px] border border-[var(--border)] text-xs bg-[var(--surface-2)]"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Link
                  href={`/projects/${p.slug}`}
                  className="btn-accent px-4 py-2 text-sm font-medium"
                >
                  View Case Study
                </Link>
                <Link
                  href="/projects"
                  className="text-sm underline underline-offset-4 hover:opacity-80"
                >
                  All Projects →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProjectsHighlights;
