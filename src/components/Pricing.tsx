import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { plans } from "../content";

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="border-t border-ink/10 py-20 lg:py-28">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="pricing-title" className="display-2 text-ink" data-reveal>
              Plans for a room,
              <br />
              not a subscription you forget.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <p className="text-[0.9375rem] leading-relaxed text-ink/65">
              Guests never pay and never need an account. The person who creates a room chooses a
              plan.
            </p>
            <p className="tag-xs mt-3 text-ink/55">
              Proposed launch plans · not available yet · prices are planning figures, not a
              commitment
            </p>
          </div>
        </div>

        <div className="mt-14 grid md:mt-16 md:grid-cols-3 md:divide-x md:divide-ink/12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={[
                "relative flex flex-col py-8 md:px-7 lg:px-9",
                plan.featured
                  ? "bg-night px-6 text-day shadow-[0_30px_60px_-40px_rgba(16,24,39,0.55)] md:-my-6 md:py-14"
                  : "border-t border-ink/12 md:border-t-0",
              ].join(" ")}
            >
              <h3
                className={`font-display text-[1.0625rem] font-semibold tracking-[-0.015em] ${
                  plan.featured ? "text-day" : "text-ink"
                }`}
              >
                {plan.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-2">
                <span
                  className={`font-display text-[2.75rem] font-semibold leading-none tracking-[-0.04em] ${
                    plan.featured ? "text-day" : "text-ink"
                  }`}
                >
                  {plan.price}
                </span>
                <span
                  className={`tag-xs ${plan.featured ? "text-day/50" : "text-ink/45"}`}
                >
                  {plan.cadence}
                </span>
              </div>

              <p
                className={`mt-3 text-[0.9375rem] leading-snug ${
                  plan.featured ? "text-day/65" : "text-ink/60"
                }`}
              >
                {plan.summary}
              </p>

              <div
                className={`mt-6 border-t pt-5 ${
                  plan.featured ? "border-day/15" : "border-ink/12"
                }`}
              >
                <ul className="space-y-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        aria-hidden="true"
                        strokeWidth={2.25}
                        className={`mt-[0.3em] h-3.5 w-3.5 shrink-0 ${
                          plan.featured ? "text-lime" : "text-ink/40"
                        }`}
                      />
                      <span
                        className={`text-[0.9375rem] leading-snug ${
                          plan.featured ? "text-day/85" : "text-ink/75"
                        }`}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p
                className={`tag-xs mt-auto pt-7 ${
                  plan.featured ? "text-day/50" : "text-ink/50"
                }`}
              >
                <Link to="/pricing" className="link-underline">See plans</Link>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-ink/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink/60">
            We are still testing storage limits and participant counts. Plans may change before
            launch, and guests will always join for free.
          </p>
          <a href="#faq" className="btn btn-ghost shrink-0 self-start sm:self-auto">
            Read the questions
          </a>
        </div>
      </div>
    </section>
  );
}
