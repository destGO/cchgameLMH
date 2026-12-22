import { memo } from "react";

const INK = "#151412";
const PAPER = "#f5f4ec";

type UV = [number, number];
interface Robe {
  x: number; y: number; h: number; w: number;
  lean?: number; cut?: 0 | 1 | 2; tilt?: number; face?: 1 | -1; look?: number;
  arms?: [number, number][];
}

/** 長袍的寬度變化：肩、肘、腰、下襬 */
const PROFILE: UV[] = [[0, 0.3], [0.08, 0.66], [0.26, 0.9], [0.46, 0.76], [0.72, 0.9], [1, 1]];
const widthAt = (v: number) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [v1, w1] = PROFILE[i], [v0, w0] = PROFILE[i - 1];
    if (v <= v1) return w0 + ((w1 - w0) * (v - v0)) / (v1 - v0);
  }
  return 1;
};
const BODY: UV[] = [[-0.3, -0.012], [-0.98, 0.075], [-1.1, 0.27], [-1, 0.48], [-1.08, 0.74], [-1.07, 1], [1.07, 1], [1.08, 0.74], [1, 0.48], [1.1, 0.27], [0.98, 0.075], [0.3, -0.012]];
/** 三種剪法：每片是一塊白紙，紙片之間的黑就是衣褶 */
const CUTS: UV[][][] = [
  [
    [[-0.2, 0.01], [-0.86, 0.09], [-0.96, 0.27], [-0.82, 0.44], [-0.5, 0.36], [-0.34, 0.18]],
    [[0.06, 0.02], [0.3, 0.1], [0.12, 0.34], [-0.34, 0.6], [-0.74, 0.97], [-0.97, 0.97], [-0.92, 0.74], [-0.56, 0.5], [-0.18, 0.32], [-0.08, 0.14]],
    [[0.36, 0.03], [0.88, 0.1], [0.96, 0.27], [0.84, 0.42], [0.56, 0.36], [0.46, 0.18]],
    [[0.36, 0.44], [0.84, 0.52], [0.95, 0.76], [0.95, 0.97], [0.56, 0.98], [0.44, 0.74], [0.2, 0.52]],
    [[0.06, 0.58], [0.26, 0.78], [0.36, 0.98], [-0.44, 0.98], [-0.2, 0.76]],
  ],
  [
    [[-0.14, 0.01], [-0.8, 0.08], [-0.95, 0.25], [-0.86, 0.5], [-0.96, 0.75], [-0.95, 0.97], [-0.56, 0.98], [-0.52, 0.62], [-0.38, 0.28]],
    [[0.1, 0.02], [0.8, 0.09], [0.96, 0.26], [0.8, 0.42], [0.2, 0.44], [-0.26, 0.5], [-0.24, 0.4], [0.34, 0.31], [0.24, 0.14]],
    [[0.62, 0.5], [0.9, 0.54], [0.97, 0.78], [0.95, 0.97], [0.68, 0.98], [0.54, 0.76]],
    [[-0.24, 0.58], [0.38, 0.53], [0.42, 0.78], [0.5, 0.98], [-0.38, 0.98], [-0.32, 0.76]],
  ],
  [
    [[-0.12, 0.01], [-0.76, 0.1], [-1, 0.4], [-0.97, 0.75], [-0.95, 0.97], [-0.66, 0.98], [-0.66, 0.6], [-0.36, 0.26]],
    [[0.08, 0.02], [0.7, 0.1], [0.92, 0.32], [0.6, 0.46], [0.1, 0.4], [-0.16, 0.2]],
    [[-0.46, 0.44], [-0.08, 0.52], [0.34, 0.6], [0.16, 0.98], [-0.5, 0.98], [-0.5, 0.7]],
    [[0.52, 0.56], [0.9, 0.5], [0.98, 0.78], [0.95, 0.98], [0.36, 0.98], [0.5, 0.76]],
  ],
];
const smooth = (ps: UV[]) => {
  const n = ps.length, q = (p: UV) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = `M${q(ps[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = ps[(i + n - 1) % n], p1 = ps[i], p2 = ps[(i + 1) % n], p3 = ps[(i + 2) % n], t = 0.13;
    d += `C${q([p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t])} ${q([p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t])} ${q(p2)}`;
  }
  return d + "Z";
};

/** 剪紙長袍人物，仿館內壁畫的黑白貼片 */
function Figure({ x, y, h, w, lean = 0, cut = 0, tilt = 0, face = 1, look = 0, arms = [] }: Robe) {
  const map = ([u, v]: UV): UV => [x + lean * Math.pow(Math.max(0, v), 1.3) + (u * face * w * widthAt(v)) / 2, y + v * h];
  return (
    <g>
      {arms.map(([hx, hy], i) => {
        const sx = x + Math.sign(hx - x) * w * 0.24, sy = y + h * 0.07;
        const dx = hx - sx, dy = hy - sy, n = (Math.hypot(dx, dy) || 1) * (dx < 0 ? -1 : 1), nx = -dy / n, ny = dx / n;
        const at = (t: number, o: number): UV => [sx + dx * t + nx * o, sy + dy * t + ny * o];
        return (
          <g key={i}>
            <path d={smooth([at(-0.12, -9), at(0.5, -9), at(1, -6), at(1.02, 5), at(0.72, 15), at(0.3, 24), at(-0.1, 15)])} fill={INK} />
            <path d={smooth([at(0.04, -4), at(0.5, -5), at(0.94, -3), at(0.95, 2), at(0.66, 9), at(0.3, 16), at(0.06, 8)])} fill={PAPER} />
          </g>
        );
      })}
      <path d={smooth(BODY.map(map))} fill={INK} />
      {CUTS[cut].map((piece, i) => <path key={i} d={smooth(piece.map(map))} fill={PAPER} />)}
      <g transform={`translate(${x + tilt * 0.35} ${y - 13}) rotate(${tilt})`}>
        <path d="M0-20C10-20 15-12 14.500-1 14 11 8 18 0 18S-14 11-14.500-1C-15-12-10-20 0-20Z" fill={INK} />
        <path transform={`scale(${face} 1) translate(0 ${-look})`} d="M-4-8C2-12 11-9 12 0 12.500 9 7 15.500 1 15.500-5 15-8 6-8-1-7-3-6-6-4-8Z" fill={PAPER} />
      </g>
    </g>
  );
}

/** 左牆：升起的人與仰望的人群 */
const Rising = () => (
  <g>
    <g fill="none" stroke={PAPER} strokeWidth="4.500" strokeLinecap="round">
      <path d="M44 92c-14 8-30-6-22-20 7-11 24-6 22 6M42 108c14 0 18 12 14 22M64 138c12 0 18 10 14 20" />
      <path d="M248 84c14 8 30-6 22-20-7-11-24-6-22 6M250 100c-14 0-18 12-14 22M228 130c-12 0-18 10-14 20" />
    </g>
    <Figure x={146} y={58} h={176} w={76} lean={16} cut={1} arms={[[78, 22], [216, 20]]} />
    <Figure x={48} y={300} h={134} w={80} lean={-6} cut={0} tilt={14} look={3} arms={[[92, 262]]} />
    <Figure x={104} y={276} h={158} w={80} lean={2} cut={1} tilt={10} look={3} />
    <Figure x={204} y={268} h={166} w={82} lean={-2} cut={0} tilt={-10} face={-1} look={3} arms={[[160, 232]]} />
    <Figure x={256} y={296} h={138} w={78} lean={6} cut={1} tilt={-14} face={-1} look={3} />
    <Figure x={152} y={330} h={104} w={96} cut={2} tilt={4} look={4} />
  </g>
);

/** 右牆：洗腳圖，也是彰基院徽的由來 */
const Washing = () => (
  <g>
    <Figure x={244} y={92} h={250} w={96} lean={8} cut={1} tilt={-8} face={-1} look={-2} />
    <Figure x={178} y={112} h={240} w={92} lean={-2} cut={0} tilt={-6} face={-1} look={-2} />
    <Figure x={58} y={98} h={336} w={112} lean={-4} cut={1} tilt={10} look={-2} />
    <path d="M206 330c-20 10-34 34-46 60l-22 6c-6 8 0 14 10 13l30-4c16-20 34-30 62-34z" fill={INK} />
    <path d="M206 340c-16 10-26 30-36 52l-20 6 26-2c16-18 32-28 58-32z" fill={PAPER} />
    <Figure x={228} y={232} h={202} w={122} lean={16} cut={2} tilt={-10} face={-1} look={-2} />
    <Figure x={100} y={286} h={148} w={134} lean={-24} cut={2} tilt={22} look={-3} arms={[[156, 388]]} />
    <path d="M122 398h76l-10 36h-56z" fill={INK} /><path d="M129 404h62l-3 8h-56z" fill={PAPER} />
  </g>
);

/** 橄欖綠壁畫牆（亮燈時的樣子），暗場由上層畫布蓋住 */
export const MuralWall = memo(function MuralWall({ w, h, plain }: { w: number; h: number; plain?: boolean }) {
  if (!w || !h) return null;
  const band = Math.min(64, Math.max(20, h * 0.095));
  const col = w > 760 ? Math.min(54, w * 0.034) : 9;
  const floor = h - 10;
  const side = (w - Math.min(w * 0.44, h * 0.92)) / 2 - col;
  const k = Math.min(side / 330, (h - band) / 470);
  const show = !plain && w > 760 && k > 0.42;
  return (
    <svg className="absolute inset-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect width={w} height={h} fill="#a3a853" />
      <rect width={w} height={band} fill="#86bfe0" />
      <rect y={band} width={w} height="3" fill="#6b7033" />
      {show && (
        <>
          <g transform={`translate(${col + (side - 300 * k) / 2} ${floor - 440 * k}) scale(${k})`}><Rising /></g>
          <g transform={`translate(${w - col - side + (side - 300 * k) / 2} ${floor - 440 * k}) scale(${k})`}><Washing /></g>
        </>
      )}
      {[0, w - col].map((x) => (
        <g key={x}>
          <rect x={x} width={col} height={h} fill="#9a2519" />
          <rect x={x + col * 0.2} width={col * 0.16} height={h} fill="#cf4a33" />
          <rect x={x + col * 0.7} width={col * 0.3} height={h} fill="#701a11" />
        </g>
      ))}
      <rect y={floor} width={w} height="10" fill="#5f6430" />
    </svg>
  );
});

export const Flame = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 60 84" className={className} aria-hidden="true">
    <path d="M30 2c4 14 22 24 22 48 0 18-10 30-22 32C18 80 8 68 8 50c0-12 6-18 9-27 3 6 4 9 8 11 4-9 1-20 5-32Z" fill="#e2a52f" />
    <path d="M30 34c3 9 11 14 11 27 0 10-5 17-11 19-6-2-11-9-11-19 0-7 3-10 5-15 2 3 2 5 4 6 2-5 0-11 2-18Z" fill="#fff3cd" />
  </svg>
);

/** 講台牆：白色摺板、金線與「焚而不毀」的火焰 */
export const PulpitWall = memo(function PulpitWall({ w, h, lit }: { w: number; h: number; lit: boolean }) {
  if (!w || !h) return null;
  const band = Math.min(64, Math.max(20, h * 0.095));
  const col = w > 760 ? Math.min(54, w * 0.034) : 9;
  const panel = Math.min(w * 0.5, Math.max(150, h * 0.42));
  const cx = w / 2;
  const fw = panel * 0.92, fh = Math.min((h - band) * 0.94, fw * 1.75);
  const base = h - 10;
  return (
    <svg className="absolute inset-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs>
        <pattern id="pleat" width="38" height="10" patternUnits="userSpaceOnUse">
          <rect width="38" height="10" fill="#eceee7" />
          <rect x="24" width="10" height="10" fill="#d5d9cf" />
          <rect x="34" width="4" height="10" fill="#c79a3b" />
        </pattern>
      </defs>
      <rect width={w} height={h} fill="url(#pleat)" />
      <rect width={w} height={band} fill="#86bfe0" />
      <rect x={cx - panel / 2} y={band} width={panel} height={h - band} fill="#3a668c" />
      <rect x={cx - panel / 2} y={band} width="4" height={h - band} fill="#c79a3b" />
      <rect x={cx + panel / 2 - 4} y={band} width="4" height={h - band} fill="#c79a3b" />
      <g transform={`translate(${cx - fw / 2} ${base - fh}) scale(${fw / 200} ${fh / 350})`}>
        <path d="M100 6c10 40 58 72 62 140 18-14 20-40 16-62 26 44 26 100 8 150-14 60-50 104-86 112-36-8-72-52-86-112C-4 184-4 128 22 84c-4 22-2 48 16 62C42 78 90 46 100 6Z" fill={lit ? "#c98a22" : "#315a7d"} />
        <path d="M100 70c6 34 38 56 40 104 12-8 16-24 14-38 16 34 14 74 2 108-12 46-34 76-56 84-22-8-44-38-56-84-12-34-14-74 2-108-2 14 2 30 14 38 2-48 34-70 40-104Z" fill={lit ? "#edb842" : "#2a4f70"} />
        <path d="M100 150c4 24 24 38 24 74 6-6 8-14 8-22 8 24 6 46-2 68-8 26-18 42-30 48-12-6-22-22-30-48-8-22-10-44-2-68 0 8 2 16 8 22 0-36 20-50 24-74Z" fill={lit ? "#fff0bf" : "#234562"} />
      </g>
      {[0, w - col].map((x) => (
        <g key={x}>
          <rect x={x} width={col} height={h} fill="#9a2519" />
          <rect x={x + col * 0.2} width={col * 0.16} height={h} fill="#cf4a33" />
          <rect x={x + col * 0.7} width={col * 0.3} height={h} fill="#701a11" />
        </g>
      ))}
      <rect y={base} width={w} height="10" fill="#7d8079" />
    </svg>
  );
});
