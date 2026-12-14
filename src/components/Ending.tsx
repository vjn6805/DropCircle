import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "./Nav";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-lime py-20 text-ink lg:py-24">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 id="cta-title" className="display-2 max-w-[16ch] lg:col-span-7" data-reveal>
            Bring everyone into one Circle.
          </h2>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="lede max-w-[28ch] text-ink/75">
              Everything worth sharing. One temporary space.
            </p>
            <a href="#demo" className="btn btn-primary group mt-6">
              Explore DropCircle
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Use cases", href: "#use-cases" },
      { label: "Question and answers", href: "#faq" },
    ],
  },
  {
    title: "Plans",
    links: [
      { label: "Free", href: "#pricing" },
      { label: "Circle Pro", href: "#pricing" },
      { label: "Circle Host", href: "#pricing" },
      { label: "Compare plans", href: "#pricing" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Privacy approach", href: "#privacy" },
      { label: "What is planned", href: "#privacy" },
      { label: "Room expiry", href: "#faq" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink pb-8 pt-16 text-paper lg:pt-20">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark className="text-paper" />
            <p className="mt-4 max-w-[26ch] text-[0.9375rem] leading-relaxed text-paper/50">
              A temporary shared space for people in the same room, at the same time.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="tag-xs mb-3 text-paper/35">{column.title}</p>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="link-underline inline-block text-[0.9375rem] text-paper/65 transition-colors hover:text-paper"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-6 border-t border-paper/15 pt-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="tag-xs text-paper/40">Terms and contact</p>
            <p className="max-w-[44ch] text-[0.875rem] leading-relaxed text-paper/50">
              Terms and contact details will be published when DropCircle launches. This site
              describes a product in development and takes no payments.
            </p>
          </div>
          <div className="space-y-1.5 sm:text-right">
            <p className="tag-xs text-paper/40">Status</p>
            <p className="text-[0.875rem] leading-relaxed text-paper/50">
              Phase 1 — brand and landing page. No live rooms yet.
            </p>
          </div>
        </div>

        <div className="mt-16 select-none border-t border-paper/10 pt-6">
          <p className="font-display text-[clamp(2.5rem,11vw,9rem)] font-semibold leading-[0.8] tracking-[-0.05em] text-paper/15">
            DropCircle
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="tag-xs text-paper/35">© 2026 DropCircle</p>
          <p className="tag-xs text-paper/35">One QR. Everyone connected.</p>
        </div>
      </div>
    </footer>
  );
}
