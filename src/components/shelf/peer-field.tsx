import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type TintCtx = {
  color: string | null;
  setColor: (color: string | null) => void;
};

const Tint = createContext<TintCtx>({ color: null, setColor: () => {} });

export function usePeerTint() {
  return useContext(Tint);
}

export function PeerTintProvider({ children }: { children: ReactNode }) {
  const [color, setColor] = useState<string | null>(null);
  return <Tint.Provider value={{ color, setColor }}>{children}</Tint.Provider>;
}

/** Keep a happ's colour in the DHT field for the life of a detail page. */
export function FieldTint({ color }: { color: string }) {
  const { setColor } = usePeerTint();
  useEffect(() => {
    setColor(color);
    return () => setColor(null);
  }, [color, setColor]);
  return null;
}

export function pulseField(x: number, y: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("grokoholic:pulse", { detail: { x, y } }),
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "").trim();
  if (h.length === 3) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  if (h.length >= 6) {
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  return [102, 204, 204];
}

const NS = "http://www.w3.org/2000/svg";
const GOSSIP = 10;
const RIPPLES = 5;

type Agent = {
  phase: number;
  speed: number;
  ring: number;
  jitter: number;
  x: number;
  y: number;
  dot: SVGCircleElement;
};

type Ripple = {
  x: number;
  y: number;
  born: number;
  el: SVGCircleElement;
  live: boolean;
};

/**
 * Holochain neighborhood: concentric DHT rings, orbiting peers, gossip to
 * the pointer (you are a node). SVG, not canvas — this is chrome, not a game.
 */
export function PeerField() {
  const svgRef = useRef<SVGSVGElement>(null);
  const { color } = usePeerTint();
  const tintRef = useRef<string | null>(null);
  tintRef.current = color;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, on: false };
    const root = getComputedStyle(document.documentElement);
    const accentHex = (root.getPropertyValue("--accent") || "#66cccc").trim();
    const accent = hexToRgb(accentHex.startsWith("#") ? accentHex : "#66cccc");
    const paperHex = (root.getPropertyValue("--paper") || "#07090e").trim();
    const paper = hexToRgb(paperHex.startsWith("#") ? paperHex : "#07090e");

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;
    let radii = [0, 0, 0];
    let agents: Agent[] = [];
    let raf = 0;
    const t0 = performance.now();

    const el = <K extends keyof SVGElementTagNameMap>(name: K) =>
      document.createElementNS(NS, name);

    let nucleus: SVGCircleElement;
    let stop0: SVGStopElement;
    let stop1: SVGStopElement;
    let rings: SVGCircleElement[] = [];
    let sweep: SVGCircleElement;
    let gossip: SVGLineElement[] = [];
    let ripples: Ripple[] = [];
    let self: SVGCircleElement;

    const seed = () => {
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      const defs = el("defs");
      const grad = el("radialGradient");
      grad.id = "dht-nucleus";
      stop0 = el("stop");
      stop0.setAttribute("offset", "0%");
      stop1 = el("stop");
      stop1.setAttribute("offset", "48%");
      const stop2 = el("stop");
      stop2.setAttribute("offset", "100%");
      stop2.setAttribute("stop-color", `rgb(${paper[0]},${paper[1]},${paper[2]})`);
      stop2.setAttribute("stop-opacity", "0");
      grad.append(stop0, stop1, stop2);
      defs.appendChild(grad);
      svg.appendChild(defs);

      nucleus = el("circle");
      nucleus.setAttribute("fill", "url(#dht-nucleus)");
      svg.appendChild(nucleus);

      rings = [0, 1, 2].map(() => {
        const c = el("circle");
        c.setAttribute("fill", "none");
        c.setAttribute("stroke-linecap", "round");
        svg.appendChild(c);
        return c;
      });

      sweep = el("circle");
      sweep.setAttribute("fill", "none");
      sweep.setAttribute("stroke-linecap", "round");
      sweep.setAttribute("stroke-dasharray", "3 18");
      svg.appendChild(sweep);

      gossip = Array.from({ length: GOSSIP }, () => {
        const line = el("line");
        line.setAttribute("stroke-linecap", "round");
        svg.appendChild(line);
        return line;
      });

      ripples = Array.from({ length: RIPPLES }, () => {
        const c = el("circle");
        c.setAttribute("fill", "none");
        c.setAttribute("stroke-width", "1.25");
        svg.appendChild(c);
        return { x: 0, y: 0, born: 0, el: c, live: false };
      });

      const counts = w < 640 ? [5, 8, 11] : [6, 10, 14];
      agents = [];
      counts.forEach((count, ring) => {
        for (let i = 0; i < count; i++) {
          const dot = el("circle");
          svg.appendChild(dot);
          const dir = ring === 1 ? -1 : 1;
          const speed = reduce ? 0 : dir * (0.07 + ring * 0.028 + (i % 5) * 0.006);
          agents.push({
            phase: (i / count) * Math.PI * 2 + ring * 0.4,
            speed,
            ring,
            jitter: reduce ? 0 : 4 + (i % 3) * 2,
            x: 0,
            y: 0,
            dot,
          });
        }
      });

      self = el("circle");
      self.setAttribute("r", "3.2");
      svg.appendChild(self);
    };

    const layout = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      cx = w * 0.5;
      cy = Math.min(h * 0.3, 268);
      R = Math.min(w * 0.5, Math.max(h * 0.46, 240));
      radii = [R * 0.34, R * 0.6, R * 0.88];
      seed();
    };

    const addRipple = (x: number, y: number) => {
      if (reduce) return;
      const slot = ripples.find((r) => !r.live) ?? ripples[0];
      slot.x = x;
      slot.y = y;
      slot.born = performance.now();
      slot.live = true;
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
    };
    const onLeave = () => {
      pointer.on = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => addRipple(e.clientX, e.clientY);
    const onPulse = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number }>).detail;
      if (d) addRipple(d.x, d.y);
    };

    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const tint = tintRef.current ? hexToRgb(tintRef.current) : accent;
      const rgb = `${tint[0]},${tint[1]},${tint[2]}`;
      const hot = Boolean(tintRef.current);
      const pullR = hot ? 260 : 200;
      const pullMax = hot ? 36 : 22;

      stop0.setAttribute("stop-color", `rgb(${rgb})`);
      stop0.setAttribute("stop-opacity", hot ? "0.38" : "0.22");
      stop1.setAttribute("stop-color", `rgb(${rgb})`);
      stop1.setAttribute("stop-opacity", hot ? "0.16" : "0.08");

      nucleus.setAttribute("cx", String(cx));
      nucleus.setAttribute("cy", String(cy));
      nucleus.setAttribute("r", String(R * 0.58));

      rings.forEach((ring, i) => {
        ring.setAttribute("cx", String(cx));
        ring.setAttribute("cy", String(cy));
        ring.setAttribute("r", String(radii[i]));
        ring.setAttribute(
          "stroke",
          `rgba(${rgb},${0.22 + i * 0.1 + (hot ? 0.1 : 0)})`,
        );
        ring.setAttribute("stroke-width", i === 2 ? "1.4" : "1");
      });

      sweep.setAttribute("cx", String(cx));
      sweep.setAttribute("cy", String(cy));
      sweep.setAttribute("r", String(radii[2] + 10));
      sweep.setAttribute("stroke", `rgba(${rgb},${hot ? 0.42 : 0.28})`);
      sweep.setAttribute("stroke-width", "1.15");
      if (!reduce) {
        sweep.setAttribute("transform", `rotate(${(t * 18) % 360} ${cx} ${cy})`);
      }

      for (const a of agents) {
        const rr = radii[a.ring] + Math.sin(t * 0.9 + a.phase) * a.jitter;
        const ang = a.phase + a.speed * t;
        let x = cx + Math.cos(ang) * rr;
        let y = cy + Math.sin(ang) * rr;
        if (pointer.on) {
          const dx = pointer.x - x;
          const dy = pointer.y - y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pullR * pullR && d2 > 4) {
            const d = Math.sqrt(d2);
            const f = (1 - d / pullR) * pullMax;
            x += (dx / d) * f;
            y += (dy / d) * f;
          }
        }
        a.x = x;
        a.y = y;
      }

      const near: { a: Agent; d: number }[] = [];
      if (pointer.on) {
        for (const a of agents) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < pullR) near.push({ a, d });
        }
        near.sort((p, q) => p.d - q.d);
      }
      for (let i = 0; i < GOSSIP; i++) {
        const hit = near[i];
        const line = gossip[i];
        if (!hit) {
          line.setAttribute("stroke-opacity", "0");
          continue;
        }
        const alpha = (1 - hit.d / pullR) * (hot ? 0.55 : 0.38);
        line.setAttribute("x1", String(hit.a.x));
        line.setAttribute("y1", String(hit.a.y));
        line.setAttribute("x2", String(pointer.x));
        line.setAttribute("y2", String(pointer.y));
        line.setAttribute("stroke", `rgba(${rgb},${alpha})`);
        line.setAttribute("stroke-width", "1");
        line.setAttribute("stroke-opacity", "1");
      }

      for (const a of agents) {
        const dx = pointer.x - a.x;
        const dy = pointer.y - a.y;
        const close = dx * dx + dy * dy < 140 * 140;
        a.dot.setAttribute("cx", String(a.x));
        a.dot.setAttribute("cy", String(a.y));
        a.dot.setAttribute("r", close ? "2.6" : a.ring === 0 ? "2.1" : "1.55");
        a.dot.setAttribute(
          "fill",
          `rgba(${rgb},${close ? 0.92 : a.ring === 0 ? 0.55 : 0.38})`,
        );
      }

      const life = 900;
      for (const r of ripples) {
        if (!r.live) {
          r.el.setAttribute("stroke-opacity", "0");
          continue;
        }
        const age = now - r.born;
        if (age > life) {
          r.live = false;
          r.el.setAttribute("stroke-opacity", "0");
          continue;
        }
        const k = age / life;
        r.el.setAttribute("cx", String(r.x));
        r.el.setAttribute("cy", String(r.y));
        r.el.setAttribute("r", String(18 + k * 220));
        r.el.setAttribute("stroke", `rgba(${rgb},${(1 - k) * 0.45})`);
      }

      if (pointer.on) {
        self.setAttribute("cx", String(pointer.x));
        self.setAttribute("cy", String(pointer.y));
        self.setAttribute("fill", `rgba(${rgb},0.95)`);
        self.setAttribute("opacity", "1");
      } else {
        self.setAttribute("opacity", "0");
      }
    };

    const loop = (now: number) => {
      if (!document.hidden) tick(now);
      raf = requestAnimationFrame(loop);
    };

    layout();
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", layout);
    window.addEventListener("grokoholic:pulse", onPulse);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", layout);
      window.removeEventListener("grokoholic:pulse", onPulse);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      aria-hidden
    />
  );
}
