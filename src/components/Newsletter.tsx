export default function Newsletter() {
  return (
    <section
      id="newsletter"
      className="border border-rule border-t-4 border-t-brand p-5 scroll-mt-16"
    >
      <h2 className="font-serif font-black text-xl leading-snug">
        Receba o PoderSE no seu e-mail
      </h2>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        O resumo diário da política sergipana, de segunda a sexta, antes das 8h.
        Grátis.
      </p>
      <form className="mt-4 flex flex-col gap-2" action="#" method="post">
        <label htmlFor="newsletter-email" className="sr-only">
          Seu e-mail
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="seu@email.com"
          className="border border-rule px-3 py-2 text-sm focus:outline-none focus:border-brand"
        />
        <button
          type="submit"
          className="bg-brand hover:bg-brand-dark text-white text-sm font-bold uppercase tracking-wide px-4 py-2 transition-colors"
        >
          Quero receber
        </button>
      </form>
      <p className="mt-3 text-[11px] text-muted">
        Ao se cadastrar, você concorda com nossa política de privacidade (LGPD).
      </p>
    </section>
  );
}
