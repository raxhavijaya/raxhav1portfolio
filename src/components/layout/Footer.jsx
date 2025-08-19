import Container from "./Container";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)]">
      <Container className="py-8 text-sm text-[var(--muted)] flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} Raxha. All rights reserved.</p>
        <p className="opacity-80">Built with Next.js & Tailwind v4</p>
      </Container>
    </footer>
  );
}
