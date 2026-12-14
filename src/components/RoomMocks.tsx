import { FileText, Image as ImageIcon, Link2 } from "lucide-react";

/**
 * Small pieces of the DropCircle interface, drawn on the light app surface so
 * the product reads as the same paper world as the marketing page.
 */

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
    paper: "bg-ink/10 text-ink/75",
    blue: "bg-blue/20 text-ink/80",
    lime: "bg-lime text-ink",
    ink: "bg-ink text-paper",
  };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display text-[8px] font-semibold leading-none ${tones[tone]} ${className}`}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center ${className}`} aria-hidden="true">
      {[
        { i: "A", t: "lime" as const },
        { i: "P", t: "paper" as const },
        { i: "M", t: "paper" as const },
        { i: "J", t: "paper" as const },
      ].map((a, index) => (
        <Avatar
          key={a.i}
          initials={a.i}
          tone={a.t}
          className={`h-[18px] w-[18px] ring-2 ring-screen ${index ? "-ml-1.5" : ""}`}
        />
      ))}
      <span className="ml-1.5 font-display text-[10px] leading-none text-ink/40">+1</span>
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
      className={`flex items-center gap-2 rounded-[5px] border border-ink/8 bg-screen-2 px-2 py-1.5 ${className}`}
    >
      <span
        className={`flex h-5 w-4 shrink-0 items-center justify-center rounded-[3px] bg-white/70 ${
          kind === "img" ? "text-ink/50" : "text-ink/50"
        }`}
      >
        <Icon aria-hidden="true" strokeWidth={1.75} className="h-3 w-3" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[10px] leading-tight text-ink/85">
          {name}
        </span>
        <span className="block truncate font-display text-[9px] leading-tight text-ink/45">
          {size}
        </span>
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
    { label: "4:00 PM", value: 62, lead: false },
    { label: "5:30 PM", value: 38, lead: true },
  ];

  return (
    <div>
      <p className={`leading-snug text-ink/85 ${large ? "text-[0.8125rem]" : "text-[10px]"}`}>
        Which slot for the review?
      </p>
      <div className={large ? "mt-2.5 space-y-2" : "mt-1.5 space-y-1.5"}>
        {options.map((option) => (
          <div key={option.label} className="flex items-center gap-2">
            <span
              className={`shrink-0 font-display tabular-nums ${
                large ? "w-[3.4rem] text-[0.625rem]" : "w-10 text-[9px]"
              } ${option.lead ? "text-ink/75" : "text-ink/45"}`}
            >
              {option.label}
            </span>
            <span
              className={`flex-1 overflow-hidden rounded-full bg-ink/8 ${
                large ? "h-[5px]" : "h-1.5"
              }`}
            >
              <span
                className={`block h-full rounded-full ${option.lead ? "bg-blue" : "bg-ink/25"}`}
                style={{ width: `${option.value}%` }}
              />
            </span>
            {!compact && (
              <span
                className={`shrink-0 text-right font-display tabular-nums text-ink/40 ${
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
    <div className={`rounded-[5px] border-l-2 border-lime bg-lime/20 px-2 py-1.5 ${className}`}>
      <p className="mb-0.5 font-display text-[8.5px] font-medium uppercase leading-none tracking-[0.04em] text-ink/45">
        note
      </p>
      <p className="font-display text-[10px] leading-snug text-ink/80">
        Review at 4. Share the final slide before we start.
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
    <div className="flex items-center gap-2 rounded-[5px] border border-ink/8 bg-screen-2 px-2 py-1.5">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-white/70 text-ink/50">
        <Link2 aria-hidden="true" strokeWidth={2} className="h-3 w-3" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-[10px] leading-tight text-ink/85">
          {label}
        </span>
        <span className="block truncate font-display text-[9px] leading-tight text-ink/45">
          {href}
        </span>
      </span>
    </div>
  );
}
