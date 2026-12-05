import { artFor } from "@/lib/happ-art";
import { cn } from "@/lib/utils";

const PIECE = {
  cream: "/bots/orb-cream.png",
  teal: "/bots/orb-teal.png",
  moss: "/bots/orb-moss.png",
  amber: "/bots/orb-amber.png",
  rose: "/bots/orb-rose.png",
  blue: "/bots/orb-blue.png",
  hex: "/bots/hex-cream.png",
  cube: "/bots/cube-cream.png",
  disc: "/bots/disc-sand.png",
  charcoal: "/bots/orb-charcoal.png",
  gold: "/bots/orb-gold.png",
  mint: "/bots/orb-mint.png",
  purple: "/bots/orb-purple.png",
  egg: "/bots/egg-cream.png",
  cone: "/bots/cone-cream.png",
  ring: "/bots/ring-cream.png",
  can: "/bots/can-cream.png",
  gem: "/bots/gem-teal.png",
  speck: "/bots/speck-cream.png",
  marble: "/bots/orb-marble.png",
  copper: "/bots/orb-copper.png",
} as const;

type Piece = keyof typeof PIECE;
type Brick = {
  x: number;
  y: number;
  r: number;
  rot?: number;
  flip?: boolean;
  piece: Piece;
};

const ALL_PIECES = Object.keys(PIECE) as Piece[];

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return h;
}

function rngFrom(id: string) {
  let h = hash(id);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
    return (h >>> 0) / 4294967296;
  };
}

const KNOWN: Record<string, Brick[]> = {
  notebooks: [
    { x: 60, y: 88, r: 28, piece: "teal" },
    { x: 66, y: 60, r: 26, rot: -9, piece: "cream" },
    { x: 54, y: 32, r: 22, rot: 8, flip: true, piece: "egg" },
  ],
  unyt: [
    { x: 40, y: 64, r: 28, rot: -6, piece: "blue" },
    { x: 82, y: 66, r: 28, rot: 6, flip: true, piece: "marble" },
  ],
  "moss-group": [
    { x: 60, y: 82, r: 22, piece: "moss" },
    { x: 78, y: 68, r: 18, rot: 14, piece: "mint" },
    { x: 42, y: 66, r: 17, rot: -16, flip: true, piece: "cream" },
    { x: 62, y: 50, r: 20, rot: 5, piece: "moss" },
    { x: 84, y: 44, r: 15, rot: 18, piece: "hex" },
  ],
  board: [
    { x: 40, y: 40, r: 23, rot: -4, piece: "cube" },
    { x: 82, y: 40, r: 23, rot: 5, flip: true, piece: "amber" },
    { x: 40, y: 82, r: 23, rot: 3, flip: true, piece: "copper" },
    { x: 82, y: 82, r: 23, rot: -6, piece: "cube" },
  ],
  ping: [
    { x: 60, y: 62, r: 34, piece: "ring" },
    { x: 60, y: 58, r: 22, piece: "rose" },
    { x: 60, y: 22, r: 11, rot: 12, piece: "speck" },
    { x: 94, y: 76, r: 11, rot: -8, flip: true, piece: "speck" },
    { x: 26, y: 76, r: 11, rot: 8, piece: "speck" },
  ],
  shelf: [
    { x: 60, y: 86, r: 34, piece: "disc" },
    { x: 34, y: 58, r: 20, rot: -7, piece: "cream" },
    { x: 60, y: 48, r: 24, piece: "gold" },
    { x: 88, y: 58, r: 18, rot: 9, flip: true, piece: "cone" },
  ],
};

function hashedBricks(id: string): Brick[] {
  const rng = rngFrom(id);
  const n = 2 + Math.floor(rng() * 3);
  const bricks: Brick[] = [];
  for (let i = 0; i < n; i++) {
    bricks.push({
      x: 34 + rng() * 52,
      y: 38 + rng() * 44,
      r: 16 + rng() * 14,
      rot: (rng() - 0.5) * 22,
      flip: rng() > 0.5,
      piece: ALL_PIECES[Math.floor(rng() * ALL_PIECES.length)],
    });
  }
  return bricks;
}

function bricksFor(id: string): Brick[] {
  return [...(KNOWN[id] ?? hashedBricks(id))].sort((a, b) => a.y - b.y);
}

export function BotLego({
  happId,
  className,
}: {
  happId: string;
  className?: string;
}) {
  const art = artFor(happId);
  const bricks = bricksFor(happId);
  return (
    <svg viewBox="0 0 120 120" className={cn("size-full overflow-visible", className)} aria-hidden>
      <circle cx="60" cy="60" r="46" fill={art.color} opacity="0.12" />
      {bricks.map((b, i) => (
        <g
          key={i}
          transform={`translate(${b.x} ${b.y}) rotate(${b.rot ?? 0}) scale(${b.flip ? -1 : 1} 1)`}
          style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}
        >
          <image href={PIECE[b.piece]} x={-b.r} y={-b.r} width={b.r * 2} height={b.r * 2} />
        </g>
      ))}
    </svg>
  );
}
