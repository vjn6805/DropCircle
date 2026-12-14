import { ArrowRight, Check, Timer } from "lucide-react";
import { Avatar, AvatarStack, FileRow, LinkRow, NoteBlock } from "./RoomMocks";
import { QrMark } from "./QrMark";

const PEERS = [
  { initials: "A", tone: "blue" as const },
  { initials: "P", tone: "lime" as const },
  { initials: "M", tone: "paper" as const },
  { initials: "J", tone: "ink" as const },
  { initials: "S", tone: "paper" as const },
];

/** The invitation, drawn inside the laptop — not as a floating object. */
function InviteCard() {
  return (
    <div className="relative" data-hero-qr>
      <span
        aria-hidden="true"
        data-qr-flash
        className="pointer-events-none absolute -inset-1 rounded-[8px] border border-lime opacity-0"
      />
      <div className="rounded-[6px] bg-paper px-2 pb-1.5 pt-2 text-ink sm:px-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[0.5rem] uppercase tracking-[0.09em] text-ink/50 sm:text-[0.5625rem]">
            scan to join
          </span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime" />
        </div>
        <QrMark className="block h-auto w-full text-ink" />
        <p className="mt-1.5 text-center font-mono text-[0.4375rem] leading-tight text-ink/45 sm:text-[0.5rem]">
          sample code · not scannable
        </p>
      </div>

      {/* Scan corners tie the invitation to the phone camera. */}
      {[
        "-left-1 -top-1 border-l-2 border-t-2",
        "-right-1 -top-1 border-r-2 border-t-2",
        "-bottom-1 -left-1 border-b-2 border-l-2",
        "-bottom-1 -right-1 border-b-2 border-r-2",
      ].map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={`pointer-events-none absolute h-2.5 w-2.5 border-lime ${position}`}
        />
      ))}
    </div>
  );
}

function LaptopScreen() {
  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-2 border-b border-white/8 px-2.5 py-[0.4375rem] sm:px-3 sm:py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
          <span className="truncate font-display text-[11px] font-semibold leading-none tracking-tight text-paper sm:text-[12px]">
            Design studio
          </span>
          <span className="tag-xs hidden shrink-0 text-paper/35 sm:inline">cs-204</span>
        </div>
        <span className="tag-xs inline-flex shrink-0 items-center gap-1 rounded-full border border-lime/25 px-1.5 py-0.5 text-lime">
          <Timer aria-hidden="true" strokeWidth={2} className="h-2.5 w-2.5" />
          1h 52m
        </span>
      </div>

      <div className="grid grid-cols-[0.62fr_1fr] gap-2 p-2 sm:gap-2.5 sm:p-3">
        <InviteCard />

        <div className="flex min-w-0 flex-col">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="tag-xs truncate text-paper/40">in the room</span>
            <AvatarStack className="hidden sm:flex" />
          </div>

          <div className="space-y-1.5">
            <FileRow name="user-research.pdf" size="2.4 MB" />
            <div data-hero-file className="opacity-0">
              <FileRow kind="img" name="moodboard.png" size="860 KB · Priya" />
            </div>
            <div className="hidden sm:block">
              <LinkRow label="Workshop moodboard" href="figma.com/moodboard" />
            </div>
            <div className="hidden sm:block">
              <NoteBlock />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Laptop() {
  return (
    <div data-hero-device="laptop" className="relative z-20">
      <div className="rounded-t-[10px] border border-white/12 bg-[#0b1420] p-[5px] shadow-[0_44px_70px_-38px_rgba(16,24,39,0.85)] sm:p-1.5">
        <div className="relative overflow-hidden rounded-[5px] bg-ink-2">
          <LaptopScreen />
        </div>
      </div>
      <div aria-hidden="true" className="-mt-px">
        <div className="mx-[-3.2%] h-[9px] rounded-b-[7px] border border-white/10 bg-ink-3" />
        <div className="mx-auto h-[3px] w-[15%] rounded-b-full bg-ink-2/90" />
      </div>
    </div>
  );
}

/** A believable camera view: the laptop's code in frame, with a scan sweep. */
function ScanScreen() {
  return (
    <div className="relative aspect-[9/17] overflow-hidden bg-[#070d14]">
      <div className="flex items-center justify-between px-2 pt-3.5">
        <span className="font-mono text-[0.375rem] uppercase tracking-[0.14em] text-paper/40">
          camera
        </span>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-paper/25" />
      </div>

      <div className="relative mx-auto mt-3.5 w-[78%]">
        <div className="relative overflow-hidden rounded-[4px] bg-paper p-1.5 text-ink">
          <QrMark className="block h-auto w-full text-ink" />
          <span
            aria-hidden="true"
            data-scan-line
            className="pointer-events-none absolute inset-x-1 top-0 h-px bg-lime opacity-0 shadow-[0_0_10px_2px_rgba(185,243,106,0.55)]"
          />
        </div>
        {[
          "-left-1 -top-1 border-l-2 border-t-2",
          "-right-1 -top-1 border-r-2 border-t-2",
          "-bottom-1 -left-1 border-b-2 border-l-2",
          "-bottom-1 -right-1 border-b-2 border-r-2",
        ].map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={`pointer-events-none absolute h-2 w-2 border-lime ${position}`}
          />
        ))}
      </div>

      <p className="mt-3 px-2 text-center font-mono text-[0.4375rem] leading-snug text-paper/55">
        Hold over the code on screen
      </p>

      <div
        data-scan-success
        className="absolute inset-x-1.5 bottom-1.5 flex items-center gap-1.5 rounded-[4px] bg-lime px-1.5 py-1.5 text-ink opacity-0"
      >
        <Check aria-hidden="true" strokeWidth={3} className="h-2.5 w-2.5" />
        <span className="truncate font-display text-[0.5rem] font-semibold leading-none">
          Joining Design studio
        </span>
      </div>
    </div>
  );
}

function JoinedScreen() {
  return (
    <div className="flex aspect-[9/17] flex-col px-2 pb-2 pt-3.5">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[0.375rem] uppercase tracking-[0.12em] text-paper/45">
          dropcircle
        </span>
        <span className="font-mono text-[0.4375rem] text-lime">1h 52m</span>
      </div>

      <div data-hero-joined className="mb-2 flex items-center gap-1.5 opacity-0">
        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-lime text-ink">
          <Check aria-hidden="true" strokeWidth={3.5} className="h-2.5 w-2.5" />
        </span>
        <span className="font-display text-[0.625rem] font-semibold leading-none text-paper">
          You are in
        </span>
      </div>

      <p className="mb-1.5 font-display text-[0.5625rem] font-semibold leading-tight text-paper/85">
        Design studio
      </p>

      <div className="mb-2 hidden items-center sm:flex">
        {PEERS.map((peer, index) => (
          <Avatar
            key={peer.initials}
            initials={peer.initials}
            tone={peer.tone}
            className={`h-[13px] w-[13px] text-[6px] ring-1 ring-ink-2 ${index ? "-ml-1" : ""}`}
          />
        ))}
        <span className="ml-1 font-mono text-[0.375rem] text-paper/45">5 here</span>
      </div>

      <p className="mb-1 mt-auto font-mono text-[0.375rem] uppercase tracking-[0.1em] text-paper/35">
        shared
      </p>
      <div className="space-y-1">
        <FileRow name="user-research.pdf" size="2.4 MB" />
        <div data-hero-file-phone className="opacity-0">
          <FileRow kind="img" name="moodboard.png" size="860 KB" />
        </div>
      </div>
    </div>
  );
}

function PhoneFrame({
  children,
  label,
  rotate,
  tone = "ink",
}: {
  children: React.ReactNode;
  label: string;
  rotate: string;
  tone?: "ink" | "paper";
}) {
  return (
    <div className={rotate}>
      <div
        role="img"
        aria-label={label}
        className="relative rounded-[20px] border border-white/15 bg-ink p-[4px] shadow-[0_28px_50px_-26px_rgba(16,24,39,0.85)]"
      >
        <div className="relative overflow-hidden rounded-[16px] bg-ink-2">
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1 z-10 h-[3px] w-7 -translate-x-1/2 rounded-full bg-black/45"
          />
          {children}
        </div>
        <span
          aria-hidden="true"
          className={`absolute -inset-px rounded-[20px] border ${
            tone === "paper" ? "border-paper/20" : "border-white/8"
          }`}
        />
      </div>
    </div>
  );
}

function Connectors({ paths, className }: { paths: string[]; className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {paths.map((d) => (
        <path
          key={`base-${d}`}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 4"
          vectorEffect="non-scaling-stroke"
          className="text-ink/25"
        />
      ))}
      {paths.map((d) => (
        <path
          key={`draw-${d}`}
          d={d}
          data-draw
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="1 1"
          strokeDashoffset="1"
          vectorEffect="non-scaling-stroke"
          className="text-blue"
        />
      ))}
      {paths.map((d) => (
        <path
          key={`pulse-${d}`}
          d={d}
          data-pulse
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="0.02 0.98"
          strokeDashoffset="0"
          vectorEffect="non-scaling-stroke"
          className="text-lime"
        />
      ))}
    </svg>
  );
}

const DESKTOP_PATHS = ["M22 54C19 51 17 48 15 45", "M88 47C85 45 83 44 80 42"];
const MOBILE_PATHS = ["M24 50C21 51 18 52 15 54", "M78 54C74 52 71 51 68 49"];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-16 pt-24 sm:pt-28 lg:pb-20 lg:pt-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[18%] top-[6%] hidden aspect-square w-[46rem] rounded-full border border-dashed border-ink/12 lg:block"
      />

      <div className="shell relative">
        <h1 className="display-1 text-ink" data-hero-heading>
          <span className="line-mask">
            <span data-hero-line>One QR.</span>
          </span>
          <span className="line-mask">
            <span data-hero-line>Everyone connected.</span>
          </span>
        </h1>

        <div className="mt-9 grid items-start gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:pr-4">
            <p className="lede max-w-[34ch] text-ink/75" data-hero-fade>
              Create a temporary space for your people. Share files, notes, links and ideas
              instantly. No accounts. No downloads. Just scan and join.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3" data-hero-fade>
              <a href="#how-it-works" className="btn btn-primary group">
                See how it works
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
              <a href="#pricing" className="btn btn-ghost">
                Explore plans
              </a>
            </div>

            <p
              className="mt-7 flex max-w-[32ch] items-start gap-2.5 text-[0.9375rem] leading-snug text-ink/55"
              data-hero-fade
            >
              <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
              <span>
                Nothing to install. Nothing to sign up for. Nothing left behind after the room
                closes.
              </span>
            </p>
          </div>

          <div className="lg:col-span-8">
            <div
              className="relative mx-auto aspect-[4/5] w-full max-w-[23rem] sm:aspect-[6/5] sm:max-w-[38rem] lg:mr-0 lg:ml-auto lg:aspect-[16/11] lg:max-w-[42rem] xl:max-w-[46rem]"
              data-hero-stage
              role="img"
              aria-label="Sequence: a laptop creates the Design studio circle and shows its QR code; a phone scans that code; a second phone joins the room; a file then appears for everyone."
            >
              <Connectors paths={MOBILE_PATHS} className="lg:hidden" />
              <Connectors paths={DESKTOP_PATHS} className="hidden lg:block" />

              <div className="absolute left-[2%] top-[1%] w-[96%] sm:left-[9%] sm:w-[82%] lg:left-[18%] lg:w-[64%]">
                <Laptop />
              </div>

              <div
                data-hero-device="phone-a"
                className="absolute left-[2%] top-[52%] z-30 w-[29%] max-w-[7.5rem] sm:left-[1%] sm:top-[50%] sm:w-[22%] sm:max-w-[8.5rem] lg:left-[0.5%] lg:top-[44%] lg:w-[18%] lg:max-w-none"
              >
                <PhoneFrame
                  rotate="-rotate-[8deg]"
                  label="A phone scanning the QR code shown on the laptop"
                >
                  <ScanScreen />
                </PhoneFrame>
              </div>

              <div
                data-hero-device="phone-b"
                className="absolute right-[2%] top-[51%] z-30 w-[27%] max-w-[7rem] sm:right-[1%] sm:top-[54%] sm:w-[21%] sm:max-w-[8rem] lg:right-[0.5%] lg:top-[48%] lg:w-[17%] lg:max-w-none"
              >
                <PhoneFrame
                  rotate="rotate-[7deg]"
                  label="A phone showing the joined room with the new shared file"
                >
                  <JoinedScreen />
                </PhoneFrame>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
