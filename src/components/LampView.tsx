import { useEffect, useRef, type RefObject } from "react";

/**
 * 無影手術燈：九顆燈泡疊成一個花瓣狀光圈。
 * 牆面、相框都是一般 DOM，黑暗是蓋在上面的畫布，光圈在畫布上挖洞。
 */
export interface BeamSpec {
  /** 以下長度都以照片寬度為單位 */
  beam: number;
  minBeam: number;
  glow: number;
  fade: number;
  sway: number;
}

export interface BeamPos { rx: number; ry: number }

interface Props {
  stage: RefObject<HTMLDivElement | null>;
  photo: RefObject<HTMLElement | null>;
  mode: "dark" | "lit" | "blackout";
  paused: boolean;
  spec: BeamSpec;
  /** 有值時，光圈變成放大鏡 */
  lens: { src: string; zoom: number } | null;
  /** 每次數字增加，燈就閃一下（答錯） */
  jolt: number;
  /** 換題時清掉餘光、燈回到起點 */
  roundKey: string;
  pos: RefObject<BeamPos>;
  onFrame: (dt: number) => void;
  onTap: () => void;
}

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
};

function makeBeam(rgb: string, peak: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 320;
  const g = c.getContext("2d")!;
  g.globalCompositeOperation = "lighter";
  const bulb = (x: number, y: number, r: number, a: number) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${a})`);
    gr.addColorStop(0.72, `rgba(${rgb},${a * 0.92})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 320, 320);
  };
  bulb(160, 160, 118, peak);
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI / 4) * i + Math.PI / 8;
    bulb(160 + Math.cos(t) * 64, 160 + Math.sin(t) * 64, 84, peak * 0.5);
  }
  return c;
}

export function LampView(props: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const head = useRef<SVGSVGElement>(null);
  const lensBox = useRef<HTMLDivElement>(null);
  const lensImg = useRef<HTMLImageElement>(null);
  const live = useRef(props);
  live.current = props;

  useEffect(() => {
    const canvas = cv.current!;
    const g = canvas.getContext("2d")!;
    const trail = document.createElement("canvas");
    const tg = trail.getContext("2d")!;
    const hole = makeBeam("255,255,255", 1);
    const warm = makeBeam("255,226,160", 0.2);
    const stage = live.current.stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const held = new Set<string>();
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let key = "";
    let jolt = live.current.jolt, blink = 0;
    let dark = 1, on = 0, spent = 0, clock = 0, last = performance.now(), raf = 0;

    const usable = () => live.current.mode === "dark" && !live.current.paused;
    const local = (e: PointerEvent) => {
      const b = stage.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as const;
    };
    const radius = (w: number) => Math.max(live.current.spec.minBeam, live.current.spec.beam * w);
    const aim = (e: PointerEvent) => {
      const [x, y] = local(e);
      target.x = x;
      // 觸控時光圈浮在手指上方，才不會被手指擋住
      target.y = e.pointerType === "mouse" ? y : y - radius(live.current.photo.current?.clientWidth ?? 300) - 14;
    };
    const down = (e: PointerEvent) => {
      if (!usable() || (e.target as HTMLElement).closest("button")) return;
      aim(e);
      if (e.pointerType === "mouse") {
        at.x = target.x; at.y = target.y;
        place();
        live.current.onTap();
      } else stage.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (usable() && (e.pointerType === "mouse" || stage.hasPointerCapture(e.pointerId))) aim(e);
    };
    const kd = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !KEYS[e.code]) return;
      held.add(e.code);
      if (usable()) e.preventDefault();
    };
    const ku = (e: KeyboardEvent) => held.delete(e.code);
    const drop = () => held.clear();

    /** 換算成照片上的相對位置，給找人的關卡判定用 */
    const place = (x = at.x, y = at.y) => {
      const el = live.current.photo.current;
      if (!el) return;
      const s = stage.getBoundingClientRect(), p = el.getBoundingClientRect();
      live.current.pos.current = { rx: (x + s.left - p.left) / p.width, ry: (y + s.top - p.top) / p.height };
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { spec, mode, paused, lens, photo, roundKey } = live.current;
      const el = photo.current;
      if (!el) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W; canvas.height = H;
        trail.width = Math.ceil(W / 4); trail.height = Math.ceil(H / 4);
      }
      const s = stage.getBoundingClientRect(), p = el.getBoundingClientRect();
      const px = p.left - s.left, py = p.top - s.top;
      const r = radius(p.width);

      if (key !== roundKey) {
        key = roundKey;
        tg.clearRect(0, 0, trail.width, trail.height);
        // 起點在照片下緣，不會一開燈就照到臉
        target.x = at.x = px + p.width * 0.5;
        target.y = at.y = py + p.height * 0.94;
        on = 0;
      }

      if (usable()) {
        let vx = 0, vy = 0;
        held.forEach((k) => { vx += KEYS[k][0]; vy += KEYS[k][1]; });
        const n = Math.hypot(vx, vy);
        if (n) {
          const v = Math.max(400, p.width * 1.15) * dt / n;
          target.x += vx * v; target.y += vy * v;
        }
        target.x = Math.min(W, Math.max(0, target.x));
        target.y = Math.min(H, Math.max(0, target.y));
        clock += dt;
        live.current.onFrame(dt);
      }
      const ease = 1 - Math.exp(-dt * 17);
      at.x += (target.x - at.x) * ease;
      at.y += (target.y - at.y) * ease;
      const amp = still ? 0 : spec.sway * p.width;
      const x = at.x + Math.sin(clock * 1.9) * amp;
      const y = at.y + Math.sin(clock * 2.7 + 1) * amp * 0.62;
      place(x, y);

      dark += ((mode === "lit" ? 0 : 1) - dark) * (1 - Math.exp(-dt * (mode === "lit" ? 7 : 20)));
      if (live.current.jolt !== jolt) { jolt = live.current.jolt; blink = 0.42; }
      blink = Math.max(0, blink - dt);
      const out = blink > 0.3 || (blink > 0.08 && blink < 0.18);
      on += ((mode === "dark" && !out ? 1 : 0) - on) * (1 - Math.exp(-dt * (mode === "dark" && !out ? 11 : 26)));

      // 餘光
      if (mode === "dark" && !paused) {
        tg.globalCompositeOperation = "source-over";
        tg.globalAlpha = Math.min(1, dt * 9);
        tg.drawImage(hole, (x - r * 1.12) / 4, (y - r * 1.12) / 4, (r * 2.24) / 4, (r * 2.24) / 4);
        spent += spec.fade * dt;
        if (spent > 0.03) {
          tg.globalCompositeOperation = "destination-out";
          tg.globalAlpha = spent;
          tg.fillRect(0, 0, trail.width, trail.height);
          spent = 0;
        }
      }

      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, W, H);
      if (dark > 0.004) {
        g.globalAlpha = dark * 0.975;
        g.fillStyle = "#0a0e0b";
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "destination-out";
        g.globalAlpha = spec.glow;
        g.drawImage(trail, 0, 0, W, H);
        g.globalAlpha = on;
        g.drawImage(hole, x - r * 1.12, y - r * 1.12, r * 2.24, r * 2.24);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = on * dark;
        g.drawImage(warm, x - r * 1.12, y - r * 1.12, r * 2.24, r * 2.24);
        // 從燈罩落下的光束
        const hx = W / 2, hy = 22;
        const a = Math.atan2(y - hy, x - hx), nx = -Math.sin(a), ny = Math.cos(a);
        const beam = g.createLinearGradient(hx, hy, x, y);
        beam.addColorStop(0, "rgba(255,232,176,.17)");
        beam.addColorStop(1, "rgba(255,232,176,.015)");
        g.fillStyle = beam;
        g.beginPath();
        g.moveTo(hx + nx * 20, hy + ny * 20);
        g.lineTo(x + nx * r * 0.86, y + ny * r * 0.86);
        g.lineTo(x - nx * r * 0.86, y - ny * r * 0.86);
        g.lineTo(hx - nx * 20, hy - ny * 20);
        g.fill();
      }
      g.globalAlpha = 1;

      if (head.current) {
        const deg = mode === "lit" ? 0 : (Math.atan2(x - W / 2, Math.max(60, y)) * -180) / Math.PI;
        head.current.style.transform = `translateX(-50%) rotate(${deg.toFixed(1)}deg)`;
      }
      const box = lensBox.current, img = lensImg.current;
      if (box && img && lens) {
        box.style.opacity = on.toFixed(2);
        box.style.width = box.style.height = `${r * 2}px`;
        box.style.transform = `translate(${x - r}px,${y - r}px)`;
        img.style.width = `${p.width * lens.zoom}px`;
        img.style.height = `${p.height * lens.zoom}px`;
        img.style.transform = `translate(${r - (x - px) * lens.zoom}px,${r - (y - py) * lens.zoom}px)`;
      }
    };

    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", drop);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", drop);
    };
  }, []);

  return (
    <>
      <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" />
      <svg ref={head} viewBox="0 0 120 64" className="lamp-head" aria-hidden="true">
        <path d="M60 0v16" stroke="#cfcabd" strokeWidth="3" />
        <path d="M50 12h20l6 10c16 5 34 16 40 30H4c6-14 24-25 40-30z" fill="#d9d5c8" />
        <path d="M60 12h10l6 10c16 5 34 16 40 30H60z" fill="#a9a698" />
        <path d="M4 52h112l-4 7H8z" fill="#6d6b61" />
        <ellipse cx="60" cy="59" rx="46" ry="4.500" fill={props.mode === "dark" ? "#fff3c9" : "#e9e6da"} />
      </svg>
      {props.lens && (
        <div ref={lensBox} className="lens">
          <img ref={lensImg} src={props.lens.src} alt="" draggable={false} />
        </div>
      )}
    </>
  );
}
