import { ChevronRight, FileText, Image as ImageIcon, Link2, StickyNote } from "lucide-react";
import { Avatar, MessageLine, PollBlock, RoomBar } from "./RoomMocks";

const people = [
  { initials: "AS", name: "Aarav S.", role: "creator", tone: "blue" as const },
  { initials: "PK", name: "Priya K.", role: "guest", tone: "lime" as const },
  { initials: "MR", name: "Meera R.", role: "guest", tone: "paper" as const },
  { initials: "JT", name: "Jon T.", role: "guest", tone: "ink" as const },
  { initials: "SD", name: "Sana D.", role: "guest", tone: "paper" as const },
];

function Participants() {
  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="tag-xs text-paper/45">in this circle</p>
        <span className="tag-xs text-paper/30">5 of 5</span>
      </div>
      <ul className="space-y-1">
        {people.map((person) => {
          const isCreator = person.role === "creator";
          return (
            <li
              key={person.initials}
              className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 ${
                isCreator ? "bg-white/[0.06]" : ""
              }`}
            >
              <Avatar
                initials={person.initials}
                tone={person.tone}
                className="h-7 w-7 text-[9px]"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.8125rem] leading-tight text-paper/90">
                  {person.name}
                </span>
                <span
                  className={`block font-mono text-[0.5625rem] uppercase tracking-[0.07em] ${
                    isCreator ? "text-lime/80" : "text-paper/30"
                  }`}
                >
                  {person.role}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FileEntry({
  kind,
  name,
  meta,
  when,
}: {
  kind: "doc" | "img";
  name: string;
  meta: string;
  when: string;
}) {
  const Icon = kind === "img" ? ImageIcon : FileText;
  return (
    <li className="flex items-center gap-3 px-3.5 py-[0.9375rem]">
      <span
        className={`flex h-9 w-8 shrink-0 items-center justify-center rounded-[3px] ${
          kind === "img" ? "bg-lime/15 text-lime" : "bg-blue/20 text-blue"
        }`}
      >
        <Icon aria-hidden="true" strokeWidth={1.7} className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.875rem] leading-tight text-paper">{name}</span>
        <span className="mt-1 block truncate font-mono text-[0.65625rem] text-paper/45">
          {meta}
        </span>
      </span>
      <span className="shrink-0 font-mono text-[0.65625rem] text-paper/35">{when}</span>
    </li>
  );
}

function Shared() {
  return (
    <div className="min-w-0">
      <div className="overflow-hidden rounded-lg border border-white/10">
        <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-3 py-2">
          <p className="tag-xs text-paper/45">shared in this room</p>
          <span className="tag-xs text-paper/30">7 items</span>
        </div>
        <ul className="divide-y divide-white/8">
          <FileEntry
            kind="doc"
            name="user-research.pdf"
            meta="PDF · 2.4 MB · Priya"
            when="2 min ago"
          />
          <FileEntry
            kind="img"
            name="moodboard.png"
            meta="PNG · 860 KB · Aarav"
            when="just now"
          />
          <li className="flex items-center gap-3 px-3.5 py-[0.9375rem]">
            <span className="flex h-9 w-8 shrink-0 items-center justify-center rounded-[3px] bg-white/8 text-paper/70">
              <Link2 aria-hidden="true" strokeWidth={1.8} className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.875rem] leading-tight text-paper">
                Workshop moodboard
              </span>
              <span className="mt-1 block truncate font-mono text-[0.65625rem] text-paper/45">
                figma.com/file/moodboard-v3
              </span>
            </span>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-paper/25" />
          </li>
          <li className="flex items-start gap-3 bg-lime/[0.05] px-3.5 py-[0.9375rem]">
            <span className="flex h-9 w-8 shrink-0 items-center justify-center rounded-[3px] bg-lime/15 text-lime">
              <StickyNote aria-hidden="true" strokeWidth={1.8} className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.875rem] leading-snug text-paper/90">
                Review at 4. Share the final slide before we start.
              </span>
              <span className="mt-0.5 block font-mono text-[0.65625rem] text-lime/60">
                note · everyone can edit
              </span>
            </span>
          </li>
        </ul>
      </div>
      <p className="mt-3 font-mono text-[0.65625rem] text-paper/40">
        Newest first · everything disappears when the timer ends
      </p>
    </div>
  );
}

function Activity() {
  return (
    <div className="min-w-0 space-y-5">
      <div>
        <div className="mb-2.5 flex items-baseline justify-between">
          <p className="tag-xs text-paper/45">open poll</p>
          <span className="font-mono text-[0.59375rem] text-lime">6 votes</span>
        </div>
        <div className="rounded-lg border border-white/10 px-3 py-3">
          <PollBlock large />
        </div>
      </div>

      <div>
        <p className="tag-xs mb-2.5 text-paper/45">conversation</p>
        <div className="space-y-2.5">
          <MessageLine initials="J" tone="paper" name="Jon" text="Is the 4 PM slot confirmed?" />
          <MessageLine initials="P" tone="lime" name="Priya" text="Dropping the venue map now." />
          <MessageLine initials="M" tone="blue" name="Meera" text="Voted 5:30 — coming from work." />
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5">
          <span className="font-mono text-[0.59375rem] text-paper/35">Write a message</span>
          <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-lime/70" />
        </div>
      </div>
    </div>
  );
}

const notes = [
  "Guests arrive from one code. No account, no install, no app store.",
  "Files, links and notes sit in one list everyone can see.",
  "The room, its poll and its chat close together at the timer.",
];

export function Demo() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="pb-20 lg:pb-28">
      <div className="shell">
        <div className="rule grid gap-6 pt-8 lg:grid-cols-12 lg:gap-8">
          <h2 id="demo-title" className="display-2 text-ink lg:col-span-5">
            The room, in detail.
          </h2>
          <p className="lede max-w-[46ch] text-ink/70 lg:col-span-6 lg:col-start-7">
            Look inside a Circle. One shared list for the work, one place for the conversation, and
            a timer in the corner that everyone can see.
          </p>
        </div>

        <div data-demo-window className="mt-10 origin-top lg:mt-14">
          <div
            className="room overflow-hidden"
            role="img"
            aria-label="Illustrative DropCircle room: Design studio, closes in 1 hour 52 minutes, five participants with one creator, shared files including user-research.pdf and moodboard.png, a note, a poll and a conversation."
          >
            <div className="room-line flex items-center gap-2 border-b px-3 py-1.5">
              <span className="flex gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
              </span>
              <span className="tag-xs ml-2 truncate text-paper/35">
                dropcircle.app/c/cs-204
              </span>
              <span className="chip ml-auto">illustrative</span>
            </div>

            <RoomBar />

            <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[186px_1fr] lg:grid-cols-[204px_1fr_262px] lg:gap-7">
              <div className="hidden md:block">
                <Participants />
              </div>
              <div className="room-line border-white/8 lg:border-l lg:pl-7">
                <Shared />
              </div>
              <div className="room-line hidden border-white/8 lg:col-start-3 lg:block lg:border-l lg:pl-7">
                <Activity />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-white/8 px-4 py-2.5 sm:px-5">
              <span className="tag-xs text-paper/45">
                5 people <span className="text-paper/20">·</span> 3.2 GB of 5 GB used
              </span>
              <span className="tag-xs text-paper/40">Room closes at 6:40 PM</span>
            </div>
          </div>
        </div>

        <ul className="mt-6 grid gap-x-10 gap-y-5 border-t border-ink/12 pt-5 sm:grid-cols-3">
          {notes.map((note) => (
            <li key={note} className="relative pl-4">
              <span
                aria-hidden="true"
                className="absolute left-0 top-[0.55em] h-px w-2 bg-ink/45"
              />
              <p className="text-[0.9375rem] leading-snug text-ink/70">{note}</p>
            </li>
          ))}
        </ul>

        <p className="tag-xs mt-8 max-w-[64ch] text-ink/45">
          Illustrative preview. DropCircle is in development — real-time rooms, uploads and expiry
          are not live yet, and the interface shown here may change before launch.
        </p>
      </div>
    </section>
  );
}
