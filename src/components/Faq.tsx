import { useState } from "react";
import { Plus } from "lucide-react";
import { faqs } from "../content";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-ink/10 bg-paper-2/60 py-20 lg:py-28">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <h2 id="faq-title" className="display-2 text-ink">
            Questions,
            <br />
            answered plainly.
          </h2>
          <p className="mt-5 max-w-[34ch] text-[0.9375rem] leading-relaxed text-ink/65">
            Answers below describe the product we are building. Anything tagged planned or proposed
            is not live yet.
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="border-t border-ink/15">
            {faqs.map((item, index) => {
              const isOpen = open === index;
              return (
                <li key={item.q} className="border-b border-ink/15">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      id={`faq-button-${index}`}
                      className="group flex w-full items-start justify-between gap-5 py-5 text-left"
                    >
                      <span className="font-display text-[1.0625rem] font-medium leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-ink/70">
                        {item.q}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span
                          className={`tag-xs hidden sm:inline ${
                            isOpen ? "text-ink/50" : "text-ink/40"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 ${
                            isOpen
                              ? "rotate-45 border-ink bg-ink text-paper"
                              : "border-ink/25 text-ink/60 group-hover:border-ink/60"
                          }`}
                        >
                          <Plus strokeWidth={2} className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[58ch] pb-6 pr-10 text-[1rem] leading-relaxed text-ink/65">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
