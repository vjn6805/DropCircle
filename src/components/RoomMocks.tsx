import { FileText, Image as ImageIcon, Link2, Timer } from "lucide-react";

export function Avatar({
  initials,
  tone = "paper",
  className = "",
}: {
  initials: string;
  tone?: "paper" | "blue" | "lime" | "ink";
  className?: string;
}) {
  const tones: Record<string, string> = {
    paper: "bg-paper/90 text-ink",
    blue: "bg-blue text-ink",
    lime: "bg-lime text-ink",
    ink: "bg-ink-3 text-paper",
  };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-mono text-[8px] leading-none tracking-tight ${tones[tone]} ${className}`}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center ${className}`} aria-hidden="true">
      {[
        { i: "A", t: "blue" as const },
        { i: "P", t: "lime" as const },
        { i: "M", t: "paper" as const },
        { i: "R", t: "ink" as const },
      ].map((a, index) => (
        <Avatar
          key={a.i}
          initials={a.i}
          tone={a.t}
          className={`h-[18px] w-[18px] ring-2 ring-ink-2 ${index ? "-ml-1.5" : ""}`}
        />
      ))}
      <span className="tag-xs ml-1.5 text-paper/60">+1</span>
    </span>
  );
}

/**
 * The room header. The name leads; the code and the lifetime are support.
 * The expiry reads as part of the room, not as a separate countdown widget.
 */
export function RoomBar({
  name = "Design studio",
  code = "cs-204",
  time = "1h 52m",
  remaining = 78,
  lifetime = "2 hours",
}: {
  name?: string;
  code?: string;
  time?: string;
  remaining?: number;
  lifetime?: string;
}) {
  return (
    <div className="border-b border-white/8 px-4 py-4 sm:px-5 sm:py-[1.125rem]">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
            <h3 className="truncate font-display text-[1.125rem] font-semibold leading-none tracking-[-0.02em] text-paper sm:text-[1.35rem]">
              {name}
            </h3>
          </div>
          <p className="tag-xs mt-2 text-paper/45">
            circle {code} <span className="text-paper/20">·</span> open to anyone with the code
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="hidden sm:block">
            <AvatarStack />
          </div>

          <div className="min-w-[7.75rem] rounded-md border border-lime/25 bg-lime/[0.06] px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-lime/80">
                closes in
              </span>
              <Timer aria-hidden="true" strokeWidth={2} className="h-3 w-3 text-lime" />
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono text-[0.9375rem] leading-none text-paper tabular-nums">
                {time}
              </span>
              <span className="font-mono text-[0.5625rem] leading-none text-paper/40">
                of {lifetime}
              </span>
            </div>
            <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-lime"
                style={{ width: `${remaining}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FileRow({
  kind = "doc",
  name,
  size,
  className = "",
}: {
  kind?: "doc" | "img";
  name: string;
  size: string;
  className?: string;
}) {
  const Icon = kind === "img" ? ImageIcon : FileText;
  return (
    <div
      className={`flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.04] px-2 py-1.5 ${className}`}
    >
      <span
        className={`flex h-5 w-4 shrink-0 items-center justify-center rounded-[3px] ${
          kind === "img" ? "bg-lime/15 text-lime" : "bg-blue/20 text-blue"
        }`}
      >
        <Icon aria-hidden="true" strokeWidth={1.75} className="h-3 w-3" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[10px] leading-tight text-paper/90">{name}</span>
        <span className="tag-xs block truncate text-paper/40">{size}</span>
      </span>
    </div>
  );
}

export function PollBlock({
  compact = false,
  large = false,
}: {
  compact?: boolean;
  large?: boolean;
}) {
  const options = [
    { label: "4:00 PM", value: 62, lead: true },
    { label: "5:30 PM", value: 38, lead: false },
  ];

  return (
    <div>
      <p className={`leading-snug text-paper ${large ? "text-[0.8125rem]" : "text-[10px]"}`}>
        Which slot for the review?
      </p>
      <div className={large ? "mt-2.5 space-y-2" : "mt-1.5 space-y-1.5"}>
        {options.map((option) => (
          <div key={option.label} className="flex items-center gap-2">
            <span
              className={`shrink-0 font-mono tabular-nums ${
                large ? "w-[3.4rem] text-[0.625rem]" : "w-10 text-[9px]"
              } ${option.lead ? "text-paper/85" : "text-paper/50"}`}
            >
              {option.label}
            </span>
            <span
              className={`flex-1 overflow-hidden rounded-full bg-white/10 ${
                large ? "h-[5px]" : "h-1.5"
              }`}
            >
              <span
                className={`block h-full rounded-full ${option.lead ? "bg-lime" : "bg-blue/70"}`}
                style={{ width: `${option.value}%` }}
              />
            </span>
            {!compact && (
              <span
                className={`shrink-0 text-right font-mono tabular-nums text-paper/45 ${
                  large ? "w-7 text-[0.625rem]" : "w-6 text-[9px]"
                }`}
              >
                {option.value}%
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function NoteBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-md border border-lime/20 bg-lime/[0.07] px-2 py-1.5 ${className}`}
    >
      <p className="tag-xs mb-0.5 text-lime/70">note</p>
      <p className="text-[10px] leading-snug text-paper/85">
        Review at 4. Share the final slide before we start.
      </p>
    </div>
  );
}

export function MessageLine({
  initials = "P",
  tone = "lime" as const,
  name = "Priya",
  text = "Dropping the venue map in a minute.",
  className = "",
}: {
  initials?: string;
  tone?: "paper" | "blue" | "lime" | "ink";
  name?: string;
  text?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-2.5 ${className}`}>
      <Avatar initials={initials} tone={tone} className="mt-0.5 h-5 w-5 text-[8px]" />
      <p className="min-w-0 text-[0.71875rem] leading-snug text-paper/70">
        <span className="mr-1.5 font-display font-semibold text-paper">{name}</span>
        {text}
      </p>
    </div>
  );
}

export function LinkRow({
  href = "figma.com/file/moodboard",
  label = "Moodboard v3",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.04] px-2 py-1.5">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-lime/15 text-lime">
        <Link2 aria-hidden="true" strokeWidth={2} className="h-3 w-3" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[10px] leading-tight text-paper/90">{label}</span>
        <span className="tag-xs block truncate text-paper/40">{href}</span>
      </span>
    </div>
  );
}
