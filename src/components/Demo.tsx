import type { ReactNode } from "react";
import {
  ChevronLeft,
  FileText,
  Link2,
  Lock,
  MoreHorizontal,
  Paperclip,
  Send,
  StickyNote,
} from "lucide-react";

/**
 * The room preview is drawn as a working product screen on the same warm paper
 * as the site: one chronological feed, one side panel, real-looking rows.
 * All content is sample data, labelled as illustrative below the panel.
 */

type Member = { initials: string; name: string; host?: boolean; you?: boolean };

const members: Member[] = [
  { initials: "AS", name: "Aarav Shah", host: true },
  { initials: "PK", name: "Priya Kulkarni", you: true },
  { initials: "MR", name: "Meera Rao" },
  { initials: "JT", name: "Jon Thomas" },
  { initials: "SD", name: "Sana D." },
];

function Person({
  initials,
  host,
  className = "h-6 w-6 text-[10px]",
}: {
  initials: string;
  host?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-semibold leading-none ${
        host ? "bg-lime text-lime-ink" : "bg-ink/10 text-ink/70"
      } ${className}`}
    >
      {initials}
    </span>
  );
}

function Meta({ items }: { items: string[] }) {
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] leading-none text-ink/45">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </span>
  );
}

function FeedRow({
  time,
  children,
  hideOnMobile = false,
}: {
  time: string;
  children: ReactNode;
  hideOnMobile?: boolean;
}) {
  return (
    <li
      className={`${
        hideOnMobile ? "hidden sm:grid" : "grid"
      } grid-cols-[2.75rem_minmax(0,1fr)] gap-3 py-3`}
    >
      <span className="pt-[3px] text-right font-display text-[10.5px] leading-none tabular-nums text-ink/30">
        {time}
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

function TypeTile({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-ink/8 bg-screen-2 text-ink/50">
      {children}
    </span>
  );
}

function DesignThumb() {
  return (
    <span
      aria-hidden="true"
      className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-[5px] border border-ink/8 bg-white"
    >
      <span className="absolute inset-x-1 top-1 h-[6px] rounded-[1px] bg-night/80" />
      <span className="absolute left-1 top-[14px] h-[7px] w-[9px] rounded-[1px] bg-blue" />
      <span className="absolute left-[19px] top-[14px] h-[7px] w-[9px] rounded-[1px] bg-lime" />
      <span className="absolute inset-x-1 bottom-[5px] h-[2px] rounded-[1px] bg-ink/15" />
    </span>
  );
}

function MapThumb() {
  return (
    <span
      aria-hidden="true"
      className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-[5px] border border-ink/8 bg-screen-2"
    >
      <span className="absolute left-1 top-[7px] h-[2px] w-[26px] rotate-[16deg] rounded-[1px] bg-ink/20" />
      <span className="absolute left-0 top-[19px] h-[2px] w-[24px] -rotate-[9deg] rounded-[1px] bg-ink/15" />
      <span className="absolute left-[6px] top-[12px] h-[6px] w-[6px] rounded-[1px] bg-ink/10" />
      <span className="absolute right-[7px] top-[16px] h-[5px] w-[5px] rounded-full bg-ink/60 ring-2 ring-screen-2" />
    </span>
  );
}

function FileLine({
  kind,
  name,
  meta,
  time,
  map,
  hideOnMobile,
}: {
  kind: "doc" | "img";
  name: string;
  meta: string[];
  time: string;
  map?: boolean;
  hideOnMobile?: boolean;
}) {
  return (
    <FeedRow time={time} hideOnMobile={hideOnMobile}>
      <div className="flex items-center gap-3">
        {kind === "img" ? (
          map ? (
            <MapThumb />
          ) : (
            <DesignThumb />
          )
        ) : (
          <TypeTile>
            <FileText aria-hidden="true" strokeWidth={1.6} className="h-4 w-4" />
          </TypeTile>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[13px] font-medium leading-tight text-ink/90">
            {name}
          </span>
          <Meta items={meta} />
        </span>
        <MoreHorizontal aria-hidden="true" className="h-4 w-4 shrink-0 text-ink/20" />
      </div>
    </FeedRow>
  );
}

function Feed() {
  return (
    <ol className="divide-y divide-ink/[0.07]">
      <FeedRow time="4:48 PM" hideOnMobile>
        <p className="flex items-center gap-2 pt-1 font-display text-[11.5px] leading-none text-ink/40">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink/25" />
          Aarav created this circle
        </p>
      </FeedRow>

      <FileLine
        kind="doc"
        name="user-research.pdf"
        meta={["PDF", "4.2 MB", "16 pages", "Priya"]}
        time="4:49 PM"
      />

      <FeedRow time="4:50 PM" hideOnMobile>
        <p className="flex items-center gap-2 pt-1 font-display text-[11.5px] leading-none text-ink/40">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink/25" />
          Meera joined with the QR code
        </p>
      </FeedRow>

      <FeedRow time="4:51 PM">
        <div className="max-w-[58ch] rounded-r-[6px] border-l-2 border-lime bg-lime/20 py-2 pl-3 pr-2.5 dark:bg-lime/10">
          <p className="font-display text-[13px] leading-relaxed text-ink/85">
            Review at 4. Share the final slide before we start.
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 font-display text-[10.5px] leading-none text-ink/45">
            <StickyNote aria-hidden="true" strokeWidth={1.8} className="h-3 w-3" />
            Priya added this note, edited just now
          </p>
        </div>
      </FeedRow>

      <FileLine
        kind="doc"
        name="session-plan.docx"
        meta={["DOCX", "96 KB", "1 page", "Meera"]}
        time="4:52 PM"
        hideOnMobile
      />

      <FileLine
        kind="img"
        name="moodboard.png"
        meta={["PNG", "860 KB", "Aarav"]}
        time="4:53 PM"
      />

      <FileLine
        kind="img"
        name="venue-map.png"
        meta={["PNG", "1.1 MB", "Jon"]}
        time="4:54 PM"
        map
      />

      <FeedRow time="4:55 PM">
        <div className="flex items-center gap-3">
          <TypeTile>
            <Link2 aria-hidden="true" strokeWidth={1.7} className="h-4 w-4" />
          </TypeTile>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[13px] font-medium leading-tight text-ink/90">
              Workshop moodboard
            </span>
            <span className="mt-1 block truncate font-display text-[11px] leading-none text-ink/45">
              figma.com/file/moodboard-v3
            </span>
          </span>
          <span className="shrink-0 rounded-[4px] border border-ink/12 px-1.5 py-[2px] font-display text-[9.5px] leading-none text-ink/40">
            Link
          </span>
        </div>
      </FeedRow>

      <FeedRow time="4:56 PM">
        <p className="flex items-center gap-2 pt-1 font-display text-[11.5px] leading-none text-ink/40">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink/25" />
          Sana joined with the QR code
        </p>
      </FeedRow>
    </ol>
  );
}

function Composer() {
  return (
    <div className="mt-3 flex items-center gap-2.5 rounded-[8px] border border-ink/12 bg-screen-2 px-3 py-2.5">
      <Paperclip aria-hidden="true" strokeWidth={1.7} className="h-3.5 w-3.5 shrink-0 text-ink/35" />
      <span className="min-w-0 flex-1 truncate font-display text-[12px] text-ink/40">
        Drop a file, paste a link, or write a note…
      </span>
      <span className="shrink-0 rounded-[5px] bg-ink px-2.5 py-1 font-display text-[11px] font-semibold leading-none text-paper">
        Add
      </span>
    </div>
  );
}

function Members() {
  return (
    <section aria-label="Participants">
      <div className="flex items-baseline justify-between">
        <h4 className="font-display text-[11.5px] font-semibold text-ink/70">In this circle</h4>
        <span className="font-display text-[10.5px] tabular-nums text-ink/35">5 of 5</span>
      </div>
      <ul className="mt-2.5 space-y-1.5 sm:space-y-2">
        {members.map((member) => (
          <li key={member.initials} className="flex items-center gap-2.5">
            <Person initials={member.initials} host={member.host} className="h-[22px] w-[22px] text-[9px]" />
            <span className="truncate font-display text-[12.5px] text-ink/80">{member.name}</span>
            {member.host && (
              <span className="ml-auto flex shrink-0 items-center gap-1 font-display text-[10px] text-ink/45">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime" />
                Host
              </span>
            )}
            {member.you && (
              <span className="ml-auto shrink-0 font-display text-[10px] text-ink/35">You</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Poll() {
  const options = [
    { label: "4:00 PM", value: 40, lead: false },
    { label: "5:30 PM", value: 60, lead: true },
  ];

  return (
    <section aria-label="Poll" className="mt-4 border-t border-ink/10 pt-3.5">
      <div className="flex items-baseline justify-between">
        <h4 className="font-display text-[11.5px] font-semibold text-ink/70">Poll</h4>
        <span className="font-display text-[10.5px] tabular-nums text-ink/35">5 votes</span>
      </div>
      <p className="mt-1.5 font-display text-[12.5px] leading-snug text-ink/85">
        Which slot for the review?
      </p>
      <div className="mt-2 space-y-2">
        {options.map((option) => (
          <div key={option.label} className="flex items-center gap-2">
            <span
              className={`w-[3.25rem] shrink-0 font-display text-[10.5px] tabular-nums ${
                option.lead ? "text-ink/75" : "text-ink/45"
              }`}
            >
              {option.label}
            </span>
            <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-ink/8">
              <span
                className={`block h-full rounded-full ${option.lead ? "bg-blue" : "bg-ink/25"}`}
                style={{ width: `${option.value}%` }}
              />
            </span>
            <span className="w-6 shrink-0 text-right font-display text-[10.5px] tabular-nums text-ink/40">
              {option.value}%
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2 font-display text-[10.5px] text-ink/35">Closes in 20 min</p>
    </section>
  );
}

function Chat() {
  const messages = [
    { initials: "JT", name: "Jon", time: "4:54", text: "Is the 4 PM slot confirmed?" },
    { initials: "PK", name: "Priya", time: "4:55", text: "Dropping the venue map now." },
    { initials: "MR", name: "Meera", time: "4:55", text: "Voted 5:30, coming from work." },
  ];

  return (
    <section aria-label="Room chat" className="mt-4 hidden border-t border-ink/10 pt-3.5 lg:block">
      <div className="flex items-baseline justify-between">
        <h4 className="font-display text-[11.5px] font-semibold text-ink/70">Room chat</h4>
        <span className="font-display text-[10.5px] text-ink/35">3 new</span>
      </div>
      <ul className="mt-2.5 space-y-2.5">
        {messages.map((message) => (
          <li key={message.text} className="flex items-start gap-2">
            <Person initials={message.initials} className="mt-0.5 h-[18px] w-[18px] text-[8px]" />
            <p className="min-w-0 font-display text-[11.5px] leading-snug text-ink/60">
              <span className="font-semibold text-ink/85">{message.name}</span>
              <span className="ml-1.5 text-[10px] tabular-nums text-ink/30">{message.time}</span>
              <span className="mt-0.5 block text-ink/65">{message.text}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-ink/12 bg-screen px-2.5 py-1.5">
        <span className="font-display text-[11px] text-ink/35">Message</span>
        <Send aria-hidden="true" strokeWidth={1.7} className="ml-auto h-3 w-3 text-ink/30" />
      </div>
    </section>
  );
}

export function Demo() {
  const notes = [
    "Guests arrive from one code. No account, no install, no app store.",
    "Files, links and notes sit in one list everyone can see.",
    "The room, its poll and its chat close together at the timer.",
  ];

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
            className="screen overflow-hidden"
            role="img"
            aria-label="Illustrative DropCircle room screen: Design studio, live with five people and 1 hour 52 minutes left. The feed lists a document, an image, a note, a map, a link and a join event. The side panel shows members, a poll and room chat."
          >
            <div className="flex items-center gap-2 border-b border-ink/10 bg-screen-3 px-3 py-2">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-ink/15" />
                <span className="h-2 w-2 rounded-full bg-ink/15" />
                <span className="h-2 w-2 rounded-full bg-ink/15" />
              </span>
              <div className="mx-auto flex w-full max-w-[19rem] items-center gap-1.5 rounded-[5px] border border-ink/10 bg-screen px-2 py-[3px]">
                <Lock aria-hidden="true" strokeWidth={2} className="h-2.5 w-2.5 text-ink/30" />
                <span className="truncate font-display text-[10.5px] leading-none text-ink/45">
                  dropcircle.app/c/cs-204
                </span>
              </div>
              <MoreHorizontal aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-ink/20" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-ink/10 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <ChevronLeft
                  aria-hidden="true"
                  strokeWidth={1.8}
                  className="hidden h-4 w-4 shrink-0 text-ink/30 sm:block"
                />
                <h3 className="truncate font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink sm:text-[1.1875rem]">
                  Design studio
                </h3>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-2 py-[3px] font-display text-[10px] font-semibold leading-none text-lime-ink">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime-ink/60" />
                  Live
                </span>
                <span className="hidden shrink-0 font-display text-[11px] text-ink/35 sm:inline">
                  cs-204
                </span>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-display text-[12px] font-medium tabular-nums text-ink">
                    1h 52m
                  </span>
                  <span className="font-display text-[10.5px] text-ink/40">left</span>
                </span>
                <span aria-hidden="true" className="hidden h-3 w-px bg-ink/12 sm:block" />
                <span className="hidden items-center -space-x-1.5 sm:flex" aria-hidden="true">
                  {members.slice(0, 4).map((member) => (
                    <Person
                      key={member.initials}
                      initials={member.initials}
                      host={member.host}
                      className="h-[22px] w-[22px] text-[9px] ring-2 ring-screen"
                    />
                  ))}
                </span>
                <span className="hidden rounded-full border border-ink/15 px-2.5 py-1 font-display text-[11px] font-medium text-ink/70 sm:inline-block">
                  Invite
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-4 sm:px-5">
              <div className="flex gap-4 overflow-x-auto sm:gap-6">
                {[
                  { label: "Everything", count: 12 },
                  { label: "Files", count: 4 },
                  { label: "Notes", count: 2 },
                  { label: "Polls", count: 1 },
                ].map((tab, index) => (
                  <span
                    key={tab.label}
                    className={`flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 pt-3 font-display text-[12.5px] leading-none ${
                      index === 0
                        ? "border-ink font-medium text-ink"
                        : "border-transparent text-ink/40"
                    }`}
                  >
                    {tab.label}
                    <span className="text-[10.5px] tabular-nums text-ink/30">{tab.count}</span>
                  </span>
                ))}
              </div>
              <span className="hidden shrink-0 font-display text-[11px] text-ink/35 sm:block">
                Newest first
              </span>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,1fr)_288px]">
              <div className="flex min-w-0 flex-col px-4 pb-4 pt-1 sm:px-5">
                <Feed />
                <Composer />
              </div>
              <div className="border-t border-ink/10 bg-screen-2 px-4 py-4 sm:px-5 lg:border-l lg:border-t-0 lg:py-5">
                <Members />
                <Poll />
                <Chat />
              </div>
            </div>
          </div>
        </div>

        <ul className="mt-6 grid gap-x-10 gap-y-5 border-t border-ink/12 pt-5 sm:grid-cols-3">
          {notes.map((note) => (
            <li key={note} className="relative pl-4">
              <span aria-hidden="true" className="absolute left-0 top-[0.55em] h-px w-2 bg-ink/45" />
              <p className="text-[0.9375rem] leading-snug text-ink/70">{note}</p>
            </li>
          ))}
        </ul>

        <p className="tag-xs mt-8 max-w-[64ch] text-ink/45">
          Illustrative preview, sample content. DropCircle is in development. Real-time rooms,
          uploads and expiry are not live yet, and this screen may change before launch.
        </p>
      </div>
    </section>
  );
}
