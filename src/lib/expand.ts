/** Max size for every open overlay. Height is auto up to this, so short cards don’t scroll. */
export type Origin = { x: number; y: number; w: number; h: number };

export function expandTarget() {
  const pad = window.innerWidth < 640 ? 12 : 32;
  const w = Math.min(640, Math.max(280, window.innerWidth - pad * 2));
  const h = Math.min(720, Math.max(240, window.innerHeight - pad * 2));
  return {
    w,
    h,
    x: Math.max(pad, (window.innerWidth - w) / 2),
    y: Math.max(pad, (window.innerHeight - h) / 2),
  };
}

export const EXPAND_CARD =
  "happ-expand overflow-y-auto overscroll-contain rounded-lg border border-[#f3ece2]/20 bg-[#100e0c]/88 text-[#f3ece2] shadow-[0_24px_80px_rgba(8,6,4,0.55)] backdrop-blur-xl";
