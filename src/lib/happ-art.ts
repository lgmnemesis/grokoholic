export type HappShape = "circle" | "hex" | "squircle";

export type HappArt = {
  color: string;
  wash: string;
  glow: string;
  shape: HappShape;
};

const ART: Record<string, HappArt> = {
  notebooks: {
    color: "#66cccc",
    wash: "rgba(102, 204, 204, 0.16)",
    glow: "rgba(102, 204, 204, 0.32)",
    shape: "circle",
  },
  unyt: {
    color: "#7cb8ff",
    wash: "rgba(124, 184, 255, 0.16)",
    glow: "rgba(124, 184, 255, 0.32)",
    shape: "squircle",
  },
  "moss-group": {
    color: "#9ae66e",
    wash: "rgba(154, 230, 110, 0.16)",
    glow: "rgba(154, 230, 110, 0.32)",
    shape: "hex",
  },
  board: {
    color: "#e8a35a",
    wash: "rgba(232, 163, 90, 0.16)",
    glow: "rgba(232, 163, 90, 0.32)",
    shape: "squircle",
  },
  ping: {
    color: "#f07aa8",
    wash: "rgba(240, 122, 168, 0.16)",
    glow: "rgba(240, 122, 168, 0.32)",
    shape: "circle",
  },
  shelf: {
    color: "#c4a574",
    wash: "rgba(196, 165, 116, 0.16)",
    glow: "rgba(196, 165, 116, 0.32)",
    shape: "squircle",
  },
};

const SHAPES: HappShape[] = ["circle", "hex", "squircle"];

function hashArt(id: string): HappArt {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  const hue = h % 360;
  const shape = SHAPES[h % SHAPES.length];
  return {
    color: `hsl(${hue} 38% 64%)`,
    wash: `hsl(${hue} 38% 64% / 0.18)`,
    glow: `hsl(${hue} 38% 64% / 0.34)`,
    shape,
  };
}

export function artFor(happId: string): HappArt {
  return ART[happId] ?? hashArt(happId);
}
