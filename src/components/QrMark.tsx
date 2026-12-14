/**
 * A decorative QR illustration.
 * The pattern is generated from a fixed seed, so it never changes between
 * renders — but it is not a valid, scannable invitation. It is labelled as a
 * sample everywhere it appears.
 */

const GRID = 25;
const FINDER = 8;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildCells() {
  const random = seeded(0x0d0c2026);
  const cells: Array<[number, number]> = [];

  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      const inFinderX = x < FINDER || x >= GRID - FINDER;
      const inFinderY = y < FINDER || y >= GRID - FINDER;
      if (inFinderX && inFinderY) continue;
      if (random() > 0.54) cells.push([x, y]);
    }
  }

  return cells;
}

const cells = buildCells();
const finders: Array<[number, number]> = [
  [0, 0],
  [GRID - 7, 0],
  [0, GRID - 7],
];

export function QrMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${GRID} ${GRID}`}
      className={className}
      role="img"
      aria-label="Sample QR code illustration"
      shapeRendering="crispEdges"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
      ))}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`} fill="none" stroke="currentColor" strokeWidth={1}>
          <rect x={x + 0.5} y={y + 0.5} width={6} height={6} />
          <rect x={x + 2} y={y + 2} width={3} height={3} fill="currentColor" stroke="none" />
        </g>
      ))}
    </svg>
  );
}

type QrPlateProps = {
  className?: string;
  /** Hides the caption on very small placements. */
  compact?: boolean;
};

export function QrPlate({ className = "", compact = false }: QrPlateProps) {
  return (
    <div
      className={`rounded-[10px] bg-paper p-3 text-ink shadow-[0_18px_40px_-18px_rgba(16,24,39,0.6)] ${className}`}
    >
      <QrMark className="block h-auto w-full" />
      {!compact && (
        <p className="tag-xs mt-2 text-center leading-tight text-ink/55">
          sample code
          <span className="mx-1 text-ink/25">·</span>
          not scannable
        </p>
      )}
    </div>
  );
}
