import type { ReactNode } from "react";
import { Check, Copy, Image as ImageIcon, Paperclip, Plus } from "lucide-react";
import { steps } from "../content";
import { QrMark } from "./QrMark";

/**
 * The four steps are shown as crops of the real product: the create dialog, the
 * join screen, the member panel and the shared feed. They use the same surface,
 * type sizes and row rhythm as the room preview below, so nothing here reads as
 * a separate illustration.
 */

function StepScreen({
  path,
  label,
  children,
}: {
  path: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="screen relative overflow-hidden" role="img" aria-label={label}>
      <div className="flex items-center gap-2 border-b border-ink/8 bg-screen-3 px-3 py-2">
        <span aria-hidden="true" className="flex gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-[4px] border border-ink/8 bg-screen px-2 py-[3px] font-display text-[10px] leading-none text-ink/40">
          {path}
        </span>
      </div>
      <div className="flex min-h-[17rem] flex-col p-3.5 sm:p-4 lg:min-h-[19.5rem]">
        {children}
      </div>
    </div>
  );
}

function RoomHead() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/8 pb-3">
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate font-display text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
          Design studio
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-1.5 py-[2px] font-display text-[9px] font-semibold leading-none text-lime-ink">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime-ink/60" />
          Live
        </span>
      </span>
      <span className="shrink-0 font-display text-[11px] tabular-nums leading-none text-ink/45">
        1h 52m left
      </span>
    </div>
  );
}

function Field({ children }: { children: ReactNode }) {
  return (
    <span className="block font-display text-[10px] font-medium uppercase tracking-[0.06em] leading-none text-ink/40">
      {children}
    </span>
  );
}

function CreateVisual() {
  return (
    <StepScreen
      path="dropcircle.app/new"
      label="The New circle dialog: a room name, a lifetime and a Create circle button."
    >
      <div className="relative flex flex-1 items-center justify-center">
        {/* The dashboard sits under the dialog, out of focus. */}
        <div aria-hidden="true" className="absolute inset-0 space-y-2 opacity-40 blur-[1px]">
          <div className="flex items-center justify-between">
            <span className="font-display text-[13px] font-semibold text-ink/70">Your circles</span>
            <span className="rounded-full border border-ink/12 px-2 py-1 font-display text-[9px] text-ink/40">
              New
            </span>
          </div>
          {["cs-204 · Design studio", "hack-night · Team 4", "trip · Goa photos"].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-3 rounded-[5px] border border-ink/8 bg-screen-2 px-2.5 py-2"
            >
              <span className="truncate font-display text-[11px] text-ink/60">{row}</span>
              <span className="shrink-0 font-display text-[9.5px] tabular-nums text-ink/35">
                1h 52m
              </span>
            </div>
          ))}
        </div>

        <div aria-hidden="true" className="absolute inset-0 bg-screen/65" />

        <div className="hiw-card relative w-full max-w-[17.5rem] rounded-[9px] border border-ink/12 bg-screen p-3.5 shadow-[0_24px_44px_-28px_rgba(16,24,39,0.55)]">
          <p className="font-display text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
            New circle
          </p>

          <div className="mt-3">
            <Field>Room name</Field>
            <div className="mt-1 flex items-center justify-between rounded-[5px] border border-ink/15 bg-screen-2 px-2.5 py-2">
              <span className="font-display text-[12px] text-ink">Design studio</span>
              <span aria-hidden="true" className="h-3.5 w-px bg-ink/50" />
            </div>
          </div>

          <div className="mt-3">
            <Field>Stays open for</Field>
            <div className="mt-1 grid grid-cols-3 gap-0.5 rounded-[5px] border border-ink/10 bg-screen-2 p-0.5">
              {["2 hours", "24 hours", "7 days"].map((option, index) => (
                <span
                  key={option}
                  className={`flex items-center justify-center rounded-[3px] py-1.5 font-display text-[10.5px] leading-none ${
                    index === 0 ? "bg-ink text-paper" : "text-ink/50"
                  }`}
                >
                  {option}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <Field>People</Field>
            <span className="flex items-center gap-2 rounded-[5px] border border-ink/12 bg-screen-2 px-2 py-1">
              <span className="font-display text-[11px] tabular-nums text-ink/60">−</span>
              <span className="font-display text-[11.5px] tabular-nums text-ink">5</span>
              <span className="font-display text-[11px] tabular-nums text-ink/60">+</span>
            </span>
          </div>

          <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-ink/8 pt-2.5">
            <span className="font-display text-[11px] text-ink/45">Cancel</span>
            <span className="rounded-full bg-ink px-3 py-1.5 font-display text-[11px] font-semibold leading-none text-paper">
              Create circle
            </span>
          </div>
        </div>
      </div>
    </StepScreen>
  );
}

function QrVisual() {
  return (
    <StepScreen
      path="dropcircle.app/c/cs-204"
      label="The join screen: a QR code for Design studio with the room link under it."
    >
      <RoomHead />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <div className="w-[58%] shrink-0 sm:w-[44%]">
          <div className="rounded-[6px] border border-night/12 bg-day p-2 text-night">
            <QrMark className="block h-auto w-full" />
          </div>
          <p className="mt-2 text-center font-display text-[9.5px] leading-tight text-ink/40">
            Sample code, not scannable
          </p>
        </div>

        <div className="flex min-w-0 flex-1 flex-col py-0.5">
          <p className="font-display text-[13px] font-medium leading-snug text-ink">
            Scan with a phone camera
          </p>
          <p className="mt-1 font-display text-[11px] leading-relaxed text-ink/45">
            No app, no sign-up. The code opens the room as a guest.
          </p>

          <div className="mt-3">
            <Field>Or send the link</Field>
            <div className="mt-1 flex items-center gap-1.5 rounded-[5px] border border-ink/12 bg-screen-2 px-2 py-1.5">
              <span className="min-w-0 flex-1 truncate font-display text-[10.5px] text-ink/60">
                dropcircle.app/c/cs-204
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] bg-ink px-1.5 py-1 font-display text-[9.5px] font-semibold leading-none text-paper">
                <Copy aria-hidden="true" strokeWidth={2.4} className="h-2.5 w-2.5" />
                Copy
              </span>
            </div>
          </div>

          <p className="mt-auto flex items-center gap-1.5 pt-3 font-display text-[10px] text-ink/40">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime" />
            Join open until the timer ends
          </p>
        </div>
      </div>
    </StepScreen>
  );
}

const joined = [
  { initials: "AS", name: "Aarav Shah", tag: "Host", host: true },
  { initials: "PK", name: "Priya Kulkarni", tag: "You" },
  { initials: "MR", name: "Meera Rao", tag: "Joined" },
  { initials: "JT", name: "Jon Thomas", tag: "Joined" },
  { initials: "SD", name: "Sana D.", tag: "Just now", fresh: true },
];

function JoinVisual() {
  return (
    <StepScreen
      path="dropcircle.app/c/cs-204"
      label="The people panel of the room: five guests have joined, one just now."
    >
      <RoomHead />

      <div className="mt-3 flex items-center justify-between">
        <span className="font-display text-[11px] font-medium text-ink/50">In this circle</span>
        <span className="font-display text-[10.5px] tabular-nums text-ink/40">5 of 5</span>
      </div>

      <ul className="mt-1 divide-y divide-ink/[0.07]">
        {joined.map((person, index) => (
          <li key={person.name} className="flex items-center gap-2.5 py-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-[9.5px] font-semibold leading-none ${
                person.host ? "bg-lime text-lime-ink" : "bg-ink/10 text-ink/70"
              }`}
            >
              {person.initials}
            </span>
            <span className="min-w-0 flex-1 truncate font-display text-[12.5px] text-ink/90">
              {person.name}
            </span>
            {person.fresh ? (
              <span className="inline-flex shrink-0 items-center gap-1 font-display text-[9.5px] font-medium leading-none text-ink/60">
                <Check aria-hidden="true" strokeWidth={3} className="h-2.5 w-2.5" />
                {person.tag}
              </span>
            ) : (
              <span
                className={`shrink-0 font-display text-[9.5px] leading-none ${
                  index === 0 ? "text-ink/60" : person.tag === "You" ? "text-ink/45" : "text-ink/35"
                }`}
              >
                {person.tag}
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-2.5 border-t border-ink/8 pt-2.5 font-display text-[10px] text-ink/40">
        Guests join as names only. No accounts, no email.
      </p>
    </StepScreen>
  );
}

function ShareVisual() {
  return (
    <StepScreen
      path="dropcircle.app/c/cs-204"
      label="The room feed after a file, a note and a poll were added."
    >
      <RoomHead />

      <div className="mt-1">
        <div className="flex items-center gap-2.5 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-ink/5 text-ink/50">
            <ImageIcon aria-hidden="true" strokeWidth={1.6} className="h-3.5 w-3.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[12.5px] font-medium leading-tight text-ink/90">
              site-photos.zip
            </span>
            <span className="mt-0.5 block font-display text-[10.5px] leading-none text-ink/45">
              ZIP · 18.2 MB · Jon
            </span>
          </span>
          <span className="shrink-0 font-display text-[9.5px] tabular-nums text-ink/30">4:55 PM</span>
        </div>

        <div className="rounded-r-[5px] border-l-2 border-lime bg-lime/20 py-2 pl-3 pr-2.5 dark:bg-lime/10">
          <p className="font-display text-[12.5px] leading-relaxed text-ink/85">
            Review at 4. Share the final slide before we start.
          </p>
          <p className="mt-1 font-display text-[10px] leading-none text-ink/45">
            Priya · edited just now
          </p>
        </div>

        <div className="mt-2.5 border-t border-ink/8 pt-2.5">
          <p className="font-display text-[12px] leading-snug text-ink/85">
            Which slot for the review?
          </p>
          <div className="mt-1.5 space-y-1.5">
            {[
              { label: "4:00 PM", value: 40, lead: false },
              { label: "5:30 PM", value: 60, lead: true },
            ].map((option) => (
              <div key={option.label} className="flex items-center gap-2">
                <span className="w-11 shrink-0 font-display text-[9.5px] tabular-nums text-ink/45">
                  {option.label}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/8">
                  <span
                    className={`block h-full rounded-full ${option.lead ? "bg-blue" : "bg-ink/25"}`}
                    style={{ width: `${option.value}%` }}
                  />
                </span>
                <span className="w-7 shrink-0 text-right font-display text-[9.5px] tabular-nums text-ink/40">
                  {option.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2 rounded-[5px] border border-ink/12 px-2.5 py-1.5">
          <Paperclip aria-hidden="true" strokeWidth={1.8} className="h-3 w-3 shrink-0 text-ink/35" />
          <span className="truncate font-display text-[10.5px] text-ink/35">
            Drop a file, paste a link…
          </span>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-2 py-1 font-display text-[9.5px] font-semibold leading-none text-paper">
            <Plus aria-hidden="true" strokeWidth={2.6} className="h-2.5 w-2.5" />
            Add
          </span>
        </div>
      </div>
    </StepScreen>
  );
}

const visuals = [CreateVisual, QrVisual, JoinVisual, ShareVisual];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      data-hiw
      className="border-t border-ink/10 bg-night text-day dark:bg-[#070d16]"
    >
      <div className="shell">
        <div className="grid gap-6 pt-16 sm:flex sm:items-end sm:justify-between lg:pt-24">
          <h2 className="display-2 max-w-[18ch] text-day" data-reveal>
            Four steps. About ten seconds.
          </h2>
          <p className="lede max-w-[34ch] text-day/60">
            A Circle starts on a screen and ends in everyone&rsquo;s pocket. This is the whole
            process, from a blank room to a shared folder.
          </p>
        </div>

        <div className="mt-10 grid lg:mt-6 lg:grid-cols-12 lg:gap-14">
          <ol className="lg:col-span-5">
            {steps.map((step, index) => {
              const Visual = visuals[index];
              return (
                <li
                  key={step.id}
                  data-hiw-step={index}
                  data-active={index === 0 ? "true" : "false"}
                  className="hiw-step rule-dark py-8 first:border-t-0 last:pb-10 lg:flex lg:min-h-[62svh] lg:flex-col lg:justify-center lg:py-0"
                >
                  <div className="flex items-center gap-3 lg:mb-4">
                    <span className="hiw-chip tag-xs flex h-6 w-6 items-center justify-center rounded-full border border-day/25 text-day/70">
                      {index + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hiw-rule h-px flex-1 origin-left bg-day/12"
                    />
                  </div>
                  <h3 className="hiw-title display-3 mt-3 text-day lg:mt-0">{step.title}</h3>
                  <p className="mt-2 max-w-[38ch] text-[0.9375rem] leading-relaxed text-day/65">
                    {step.copy}
                  </p>

                  <div className="mt-5 max-w-[21rem] lg:hidden">
                    <Visual />
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[15vh] pb-16">
              <div className="mx-auto w-full max-w-[33rem]" data-hiw-stage>
                <div className="relative aspect-[4/3.15]">
                  {visuals.map((Visual, index) => (
                    <div
                      key={steps[index].id}
                      data-hiw-panel={index}
                      data-active={index === 0 ? "true" : "false"}
                      className="hiw-panel absolute inset-0 flex items-center"
                    >
                      <div className="w-full">
                        <Visual />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <span className="tag-xs tabular-nums text-day/40">
                    <span data-hiw-count className="text-day/80">01</span> / 04
                  </span>
                  <span className="relative h-px flex-1 bg-day/15" aria-hidden="true">
                    <span
                      data-hiw-progress
                      className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-lime"
                    />
                  </span>
                  <span className="tag-xs text-day/40">Four steps</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
