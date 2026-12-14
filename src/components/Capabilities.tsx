import { useState } from "react";
import {
  Archive,
  Image as ImageIcon,
  Link2,
  MessagesSquare,
  StickyNote,
  Vote,
  FileText,
} from "lucide-react";
import { capabilities } from "../content";

const icons = [FileText, ImageIcon, Link2, StickyNote, MessagesSquare, Vote, Archive];

const radius = 39;

export function Capabilities() {
  const [active, setActive] = useState(0);

  return (
    <section id="features" aria-labelledby="features-title" className="bg-paper pb-24 pt-20 lg:pb-32 lg:pt-28">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 id="features-title" className="display-2 max-w-[16ch] text-ink" data-reveal>
              Everything in one circle.
            </h2>
            <p className="lede mt-5 max-w-[40ch] text-ink/70">
              Seven things a group normally spreads across five apps and three group chats. Here
              they sit in one room, under one timer.
            </p>

            <ul className="mt-9 border-t border-ink/12">
              {capabilities.map((capability, index) => {
                const isActive = index === active;
                return (
                  <li key={capability.id} className="border-b border-ink/12">
                    <button
                      type="button"
                      onClick={() => setActive(index)}
                      onMouseEnter={() => setActive(index)}
                      onFocus={() => setActive(index)}
                      aria-pressed={isActive}
                      className="group flex w-full items-baseline gap-3 py-3.5 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${
                          isActive ? "bg-ink" : "bg-ink/20 group-hover:bg-ink/40"
                        }`}
                      />
                      <span
                        className={`font-display text-[1.0625rem] font-medium tracking-[-0.015em] transition-colors duration-300 ${
                          isActive ? "text-ink" : "text-ink/60 group-hover:text-ink/85"
                        }`}
                      >
                        {capability.name}
                      </span>
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isActive ? "grid-rows-[1fr]" : "grid-rows-[1fr] lg:grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-[36ch] pb-4 pl-[1.1rem] text-[0.9375rem] leading-relaxed text-ink/60">
                          {capability.copy}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="relative mx-auto mt-4 aspect-square w-full max-w-[30rem] sm:max-w-[34rem] lg:mt-0">
              <div
                aria-hidden="true"
                className="absolute inset-[11%] rounded-full border border-dashed border-ink/25"
              />
              <div
                aria-hidden="true"
                className="absolute inset-[22%] rounded-full border border-ink/8"
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
                <p className="font-display text-lg font-semibold tracking-tight text-ink">
                  your circle
                </p>
                <p className="tag-xs text-ink/45">expires in 1h 52m</p>
              </div>

              {capabilities.map((capability, index) => {
                const Icon = icons[index];
                const angle = (-90 + (360 / capabilities.length) * index) * (Math.PI / 180);
                const left = 50 + radius * Math.cos(angle);
                const top = 50 + radius * Math.sin(angle);
                const isActive = index === active;

                return (
                  <div
                    key={capability.id}
                    aria-hidden="true"
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-300 ease-out sm:h-14 sm:w-14 ${
                        isActive
                          ? "scale-110 border-ink bg-ink text-lime"
                          : "border-ink/20 bg-paper text-ink/55"
                      }`}
                    >
                      <Icon strokeWidth={1.6} className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
