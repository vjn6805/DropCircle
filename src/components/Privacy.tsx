import { privacyPrinciples } from "../content";

export function Privacy() {
  return (
    <section id="privacy" aria-labelledby="privacy-title" className="bg-ink py-20 text-paper lg:py-28">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <h2 id="privacy-title" className="display-2 text-paper lg:col-span-7" data-reveal>
            <span className="block">Your shared space is temporary.</span>
            <span className="block text-paper/95">Your files aren&rsquo;t ours to keep.</span>
          </h2>
          <p className="lede max-w-[34ch] text-paper/65 lg:col-span-4 lg:col-start-9 lg:self-end">
            A room that disappears needs careful rules. These are the ones we are designing the
            platform around — not features you can try today.
          </p>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:mt-16">
          {privacyPrinciples.map((principle) => (
            <div key={principle.title} className="rule-dark pt-5">
              <h3 className="font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-paper">
                {principle.title}
              </h3>
              <p className="mt-2.5 max-w-[44ch] text-[0.9375rem] leading-relaxed text-paper/65">
                {principle.copy}
              </p>
            </div>
          ))}
        </div>

        <div className="rule-dark mt-14 grid gap-4 pt-6 lg:grid-cols-12">
          <p className="tag-xs text-lime lg:col-span-2">what we can claim</p>
          <p className="max-w-[74ch] text-[0.9375rem] leading-relaxed text-paper/65 lg:col-span-9">
            DropCircle has no live backend yet. This page describes the privacy we intend to build,
            not guarantees we have verified. We do not claim end-to-end encryption, a zero-knowledge
            design, or that our team cannot access your files. When the platform ships we will
            publish exactly what is encrypted, where keys live and what is retained.
          </p>
        </div>
      </div>
    </section>
  );
}
