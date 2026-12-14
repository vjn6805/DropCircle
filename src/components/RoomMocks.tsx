import { FileText, Image as ImageIcon, Link2 } from "lucide-react";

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
    paper: "bg-white/15 text-paper/85",
    blue: "bg-blue/30 text-paper/90",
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
        className={`flex h-5 w-4 shrink-0 items-center justify-center rounded-[3px] bg-white/8 ${
          kind === "img" ? "text-lime/80" : "text-blue/90"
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
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-white/8 text-paper/60">
        <Link2 aria-hidden="true" strokeWidth={2} className="h-3 w-3" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[10px] leading-tight text-paper/90">{label}</span>
        <span className="tag-xs block truncate text-paper/40">{href}</span>
      </span>
    </div>
  );
}
