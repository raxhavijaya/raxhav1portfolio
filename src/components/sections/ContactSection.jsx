const ContactSection = () => {
  return (
    <section className="py-16 md:py-20">
      <div className="card-surface p-6 md:p-8 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-[var(--heading)]">
          Let’s Collaborate
        </h2>
        <p className="mt-2 text-sm md:text-base text-[var(--muted)] max-w-2xl mx-auto">
          Punya ide project atau butuh bantuan ngebut delivery? Kirim pesan, gue
          bakal balas secepatnya.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <a
            href="/contact"
            className="btn-accent px-5 py-3 text-base font-medium"
          >
            Contact Form
          </a>
          <a
            href="mailto:hello@yourdomain.com"
            className="px-5 py-3 text-base font-medium rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] hover:opacity-90 transition"
          >
            Email Me
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
