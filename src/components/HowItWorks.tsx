import type { ReactNode } from "react";
import { Check, QrCode, Users } from "lucide-react";
import { steps } from "../content";
import { QrMark } from "./QrMark";
import { Avatar, FileRow, NoteBlock, PollBlock } from "./RoomMocks";

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="screen relative overflow-hidden p-4 sm:p-5" role="img" aria-label={label}>
      {children}
    </div>
  );
}

function CreateVisual() {
  return (
    <Frame label="Mock panel for creating a circle with a name, a lifetime and a participant limit.">
      <p className="font-display text-[10.5px] font-medium text-ink/45">New circle</p>
      <div className="screen-sunken mt-2 px-3 py-2.5">
        <p className="font-display text-[9.5px] leading-none text-ink/40">Room name</p>
        <p className="mt-1 font-display text-sm font-medium text-ink">Design studio</p>
      </div>
      <p className="mb-2 mt-4 font-display text-[9.5px] leading-none text-ink/40">Stays open for</p>
      <div className="flex flex-wrap gap-1.5">
        {["2 hours", "24 hours", "7 days"].map((option, index) => (
          <span
            key={option}
            className={`rounded-full border px-2.5 py-1 font-display text-[10px] leading-none ${
              index === 0
                ? "border-ink bg-ink text-paper"
                : "border-ink/15 text-ink/50"
            }`}
          >
            {option}
          </span>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <span className="font-display text-[10px] text-ink/45">Up to 5 people</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 font-display text-[11px] font-semibold leading-none text-paper">
          Create circle
        </span>
      </div>
    </Frame>
  );
}

function QrVisual() {
  return (
    <Frame label="Mock panel showing a sample QR code with scan corners.">
      <div className="flex items-center justify-between">
        <p className="font-display text-[10.5px] font-medium text-ink/45">Scan to join</p>
        <span className="inline-flex items-center gap-1.5 font-display text-[10px] text-ink/40">
          <QrCode aria-hidden="true" strokeWidth={2} className="h-3 w-3" />
          on screen
        </span>
      </div>
      <div className="mx-auto mt-4 w-[58%] max-w-[10rem]">
        <div className="relative rounded-[6px] border border-night/12 bg-day p-2.5 text-night">
          <QrMark className="block h-auto w-full" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-1 -top-1 h-4 w-4 border-l-2 border-t-2 border-lime"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1 -top-1 h-4 w-4 border-r-2 border-t-2 border-lime"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -left-1 h-4 w-4 border-b-2 border-l-2 border-lime"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -right-1 h-4 w-4 border-b-2 border-r-2 border-lime"
          />
        </div>
      </div>
      <p className="mt-4 text-center font-display text-[10px] text-ink/50">dropcircle.app/c/cs-204</p>
      <p className="mt-1 text-center font-display text-[9.5px] text-ink/40">
        Sample code, not scannable
      </p>
    </Frame>
  );
}

function JoinVisual() {
  const people = ["Aarav S.", "Priya K.", "Meera R.", "Jon T.", "Sana D."];
  return (
    <Frame label="Mock panel listing five participants who joined the circle.">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-[10.5px] font-medium text-ink/45">Joining</p>
        <span className="font-display text-[10px] tabular-nums text-ink/40">5 of 5</span>
      </div>
      <ul className="space-y-1.5">
        {people.map((person, index) => (
          <li
            key={person}
            className="flex items-center gap-2 rounded-[5px] border border-ink/8 bg-screen-2 px-2 py-1.5"
          >
            <Avatar
              initials={person.slice(0, 1)}
              tone={index === 0 ? "lime" : "paper"}
              className="h-5 w-5 text-[8px]"
            />
            <span className="font-display text-[11px] text-ink/80">{person}</span>
            <span className="ml-auto inline-flex items-center gap-1 font-display text-[9.5px] text-ink/50">
              <Check aria-hidden="true" strokeWidth={3} className="h-3 w-3" />
              in
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 font-display text-[10px] text-ink/40">
        <Users aria-hidden="true" strokeWidth={2} className="h-3 w-3" />
        No account needed
      </p>
    </Frame>
  );
}

function ShareVisual() {
  return (
    <Frame label="Mock panel with a file, a note and a poll added to the room.">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-[10.5px] font-medium text-ink/45">Just added</p>
        <span className="font-display text-[10px] text-ink/35">everyone sees it</span>
      </div>
      <div className="space-y-2">
        <FileRow kind="img" name="site-photos.zip" size="18.2 MB" />
        <NoteBlock />
        <PollBlock />
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full border border-ink/12 px-3 py-1.5">
        <span className="font-display text-[10px] text-ink/35">Add to this circle</span>
        <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-ink/40" />
      </div>
    </Frame>
  );
}

const visuals = [CreateVisual, QrVisual, JoinVisual, ShareVisual];

export function HowItWorks() {
  return (
    <section id="how-it-works" data-hiw className="border-t border-ink/10 bg-night text-day dark:bg-[#070d16]">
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
                  className="hiw-step rule-dark grid grid-cols-[2.25rem_1fr] gap-x-4 py-8 first:border-t-0 last:pb-10 lg:min-h-[64svh] lg:flex lg:flex-col lg:justify-center lg:py-0"
                >
                  <span className="tag-xs flex h-5 w-5 items-center justify-center rounded-full border border-day/20 text-day/70 lg:mb-5">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="display-3 text-day">{step.title}</h3>
                    <p className="mt-2 max-w-[38ch] text-[0.9375rem] leading-relaxed text-day/65">
                      {step.copy}
                    </p>

                    <div className="mt-5 max-w-[22rem] lg:hidden">
                      <Visual />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[16vh] pb-16">
              <div className="relative mx-auto aspect-[4/3] w-full max-w-[35rem]">
                {visuals.map((Visual, index) => (
                  <div
                    key={steps[index].id}
                    data-hiw-panel={index}
                    data-active={index === 0 ? "true" : "false"}
                    className="hiw-panel absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-full">
                      <Visual />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mx-auto mt-8 flex max-w-[35rem] items-center gap-4">
                <span className="tag-xs text-day/40">01</span>
                <span className="relative h-px flex-1 bg-day/15" aria-hidden="true">
                  <span
                    data-hiw-progress
                    className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-lime"
                  />
                </span>
                <span className="tag-xs text-day/40">04</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
