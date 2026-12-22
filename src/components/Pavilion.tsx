import { memo, useMemo } from "react";

/**
 * 蘭大衛夫婦切膚之愛紀念館（原蘭大衛紀念教會）的正面：
 * 八角攢尖頂、藍色琉璃瓦、紅柱、水洗石牆。
 * 以真正的八角形平面投影計算，任何螢幕比例都成立。
 */
const K1 = Math.sin(Math.PI / 8); // 正面兩個轉角
const K2 = Math.sin((3 * Math.PI) / 8); // 側面兩個轉角
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function pavilionGeo(w: number, h: number, eaveY: number) {
  const R = Math.max(w * 0.62, Math.min(w * 1.2, h * 0.95, 740));
  const Rw = R * 0.86;
  const colW = clamp(R * 0.052, 24, 50);
  const topY = Math.max(eaveY - R * 0.4, h < 520 ? 26 : w > 719 ? 88 : 66);
  return { cx: w / 2, R, Rw, colW, topY, bay: 2 * K1 * Rw - colW };
}

type Pt = [number, number];
const S = [0.04, 0.07, 0.11, 0.16, 0.22, 0.29, 0.37, 0.46, 0.56, 0.66, 0.76, 0.86, 0.94, 1];
const poly = (ps: Pt[]) => "M" + ps.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");

const FACETS = [
  { a: -K2, b: -K1, pan: "#3b8cc7", rib: "#7cc3ee", hi: "#b9e2f8" },
  { a: -K1, b: K1, pan: "#3381bb", rib: "#69b5e6", hi: "#a6d8f4" },
  { a: K1, b: K2, pan: "#276a9f", rib: "#4d9bd0", hi: "#83c1e8" },
];
const RIBS = 17;

export const Pavilion = memo(function Pavilion({ w, h, eaveY }: { w: number; h: number; eaveY: number }) {
  const art = useMemo(() => {
    const { cx, R, Rw, colW, topY } = pavilionGeo(w, h, eaveY);
    const lift = R * 0.03;
    const drop = (s: number) => {
      const q = (s - S[0]) / (1 - S[0]);
      return 0.7 * (1 - Math.pow(1 - q, 2.4)) + 0.3 * q;
    };
    const at = (s: number, k: number, c: number): Pt => [
      cx + R * s * k,
      topY + (eaveY - topY) * drop(s) - lift * Math.pow(s, 7) * Math.pow(Math.abs(c), 5),
    ];
    const facetAt = (i: number, s: number, u: number) => {
      const f = FACETS[i];
      return at(s, f.a + (f.b - f.a) * u, 2 * u - 1);
    };
    const strip = (i: number, u0: number, u1: number) =>
      poly([...S.map((s) => facetAt(i, s, u0)), ...[...S].reverse().map((s) => facetAt(i, s, u1))]) + "Z";

    const us = Array.from({ length: 25 }, (_, i) => i / 24);
    const eave = FACETS.flatMap((_, i) => us.map((u) => facetAt(i, 1, u)));
    const fh = clamp(R * 0.02, 9, 18);
    const tile = (2 * K1 * R) / RIBS;

    const roof = FACETS.map((f, i) => ({
      f,
      // 屋面底緣要跟著起翹的簷口，不能拉直線
      pan: poly([...S.map((s) => facetAt(i, s, 0)), ...us.map((u) => facetAt(i, 1, u)), ...[...S].reverse().map((s) => facetAt(i, s, 1))]) + "Z",
      ribs: Array.from({ length: RIBS }, (_, n) => {
        const u = (n + 0.5) / RIBS;
        const half = 0.29 / RIBS;
        const [x, y] = facetAt(i, 1, u);
        const [x2, y2] = facetAt(i, 1, Math.min(1, u + 1 / RIBS));
        const span = (f.b - f.a) * R / RIBS;
        return {
          d: strip(i, u - half, u + half),
          hi: poly(S.slice(1).map((s) => facetAt(i, s, u - half * 0.35))),
          x, y, r: span * 0.31,
          rx: span * 0.31,
          drip: n < RIBS - 1 ? `M${x.toFixed(1)} ${(y - 1).toFixed(1)}L${x2.toFixed(1)} ${(y2 - 1).toFixed(1)}Q${((x + x2) / 2 + span * 0.2).toFixed(1)} ${((y + y2) / 2 + tile * 0.32).toFixed(1)} ${((x + x2) / 2).toFixed(1)} ${((y + y2) / 2 + tile * 0.44).toFixed(1)}Q${((x + x2) / 2 - span * 0.2).toFixed(1)} ${((y + y2) / 2 + tile * 0.32).toFixed(1)} ${x.toFixed(1)} ${(y - 1).toFixed(1)}Z` : "",
        };
      }),
    }));
    const courses = [0.13, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84, 0.92].map((s) => poly(FACETS.flatMap((_, i) => us.filter((_, n) => n % 3 === 0).map((u) => facetAt(i, s, u)))));

    const ridge = (k: number) => {
      const wd = (t: number) => R * (0.0045 + 0.0085 * t);
      const line = [...S, 1.03].map((t) => {
        const [x, y] = at(Math.min(t, 1), k * (t > 1 ? 1.022 : 1), 1);
        return { t, p: [x, y - (t > 1 ? R * 0.007 : 0)] as Pt };
      });
      // 依坡度取法線，屋脊在平緩處才不會變細
      const off = (m: number) => line.map(({ t, p }, i): Pt => {
        const a = line[Math.max(0, i - 1)].p, b = line[Math.min(line.length - 1, i + 1)].p;
        const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = k < 0 ? -1 : 1;
        const nx = ((b[1] - a[1]) / n) * s, ny = (-(b[0] - a[0]) / n) * s;
        return [p[0] + nx * wd(t) * m, p[1] + ny * wd(t) * m];
      });
      const end = off(0.7)[line.length - 1];
      return { d: poly([...off(-0.35), ...off(1.6).reverse()]) + "Z", mid: poly(off(0.6)), end, r: R * 0.0145 };
    };

    const ground = h - clamp(h * 0.075, 26, 66);
    return { cx, R, Rw, colW, topY, eave, fh, roof, courses, ridges: [-K2, -K1, K1, K2].map(ridge), ground, tile };
  }, [w, h, eaveY]);

  if (!w || !h) return null;
  const { cx, R, Rw, colW, topY, eave, fh, roof, courses, ridges, ground } = art;
  const cols = [-K2, -K1, K1, K2].map((k) => cx + Rw * k);
  const drum = clamp(R * 0.04, 22, 40);
  const cross = Math.max(5, drum * 0.2);
  const tall = drum * 1.5;
  const sideW = Rw * (K2 - K1) - colW;
  const latH = clamp(R * 0.17, 60, 160);
  const latY = eaveY + fh + 14;
  const planter = clamp(R * 0.035, 16, 32);
  const shrub = clamp(R * 0.14, 56, 128);
  const wallTop = eaveY - 6;

  return (
    <svg className="absolute inset-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs>
        <pattern id="lattice" width="28" height="20" patternUnits="userSpaceOnUse">
          <rect width="28" height="20" fill="#5a2118" />
          <rect y="0" width="28" height="1.500" fill="#8a5a2c" />
          <rect x="9" width="11" height="20" fill="#7c281b" />
          <rect x="4" y="4" width="21" height="8" fill="#7c281b" />
          <rect x="9" width="3" height="20" fill="#8d3322" />
        </pattern>
        <pattern id="brick" width="26" height="14" patternUnits="userSpaceOnUse">
          <rect width="26" height="14" fill="#c9b7a2" />
          <rect x=".7" y=".7" width="24.6" height="5.6" fill="#a4563f" />
          <rect x="-12.3" y="7.7" width="24.6" height="5.6" fill="#95492f" />
          <rect x="13.7" y="7.7" width="24.6" height="5.6" fill="#ad6148" />
        </pattern>
      </defs>

      {/* 老照片裡橫過天空的電線 */}
      <g stroke="#6f7f7b" strokeWidth="1" fill="none" opacity=".55">
        {[0.055, 0.085, 0.112, 0.15].map((k, i) => (
          <path key={k} d={`M0 ${h * k}Q${w * (0.5 + i * 0.04)} ${h * k + 9 + i * 2} ${w} ${h * k + 5 - i * 3}`} />
        ))}
      </g>

      {/* 十字架與寶頂 */}
      <g>
        <rect x={cx - cross / 2} y={topY - drum * 0.7 - tall} width={cross} height={tall} fill="#7fb8ac" />
        <rect x={cx - drum * 0.5} y={topY - drum * 0.7 - tall * 0.76} width={drum} height={cross} fill="#7fb8ac" />
        <rect x={cx} y={topY - drum * 0.7 - tall} width={cross / 2} height={tall} fill="#5b978b" />
        <path d={`M${cx - drum} ${topY - drum * 0.62}h${drum * 2}v${drum * 0.72}q${-drum} ${drum * 0.4} ${-drum * 2} 0z`} fill="#3f8078" />
        <ellipse cx={cx} cy={topY - drum * 0.62} rx={drum} ry={drum * 0.26} fill="#69aaa0" />
      </g>

      {/* 牆 */}
      <rect x={cols[0]} y={wallTop} width={cols[3] - cols[0]} height={ground - wallTop} fill="#b7ac96" />
      <rect x={cols[1]} y={wallTop} width={cols[2] - cols[1]} height={ground - wallTop} fill="#c7bda8" />
      {[cols[0] + colW / 2 + 12, cols[2] + colW / 2 + 12].map((x) => (
        <g key={x} transform={`translate(${x} ${latY})`}>
          <rect width={Math.max(0, sideW - 24)} height={latH} fill="url(#lattice)" />
          <rect y={latH} width={Math.max(0, sideW - 24)} height="7" fill="#d9d1bf" />
        </g>
      ))}
      <rect x={cols[0]} y={wallTop} width={cols[3] - cols[0]} height={fh + R * 0.03 + 6} fill="#4b4336" opacity=".34" />

      {/* 紅柱 */}
      {cols.map((x) => (
        <g key={x}>
          <rect x={x - colW / 2} y={wallTop} width={colW} height={ground - wallTop} fill="#9f2c20" />
          <rect x={x - colW * 0.3} y={wallTop} width={colW * 0.17} height={ground - wallTop} fill="#c1452f" />
          <rect x={x + colW * 0.22} y={wallTop} width={colW * 0.28} height={ground - wallTop} fill="#7a1e15" />
          <rect x={x - colW / 2} y={wallTop} width={colW} height={fh + R * 0.03 + 6} fill="#3a120d" opacity=".4" />
        </g>
      ))}

      {/* 屋頂 */}
      <path d={poly([...eave, ...[...eave].reverse().map(([x, y]) => [x, y + fh * 1.9] as Pt)]) + "Z"} fill="#eef1ea" />
      <path d={poly(eave.map(([x, y]) => [x, y + fh * 1.9] as Pt))} fill="none" stroke="#a9ada1" strokeWidth="2" />
      {roof.map(({ f, pan, ribs }, i) => (
        <g key={i}>
          <path d={pan} fill={f.pan} />
          {ribs.map((r, n) => r.drip && <path key={`d${n}`} d={r.drip} fill={f.pan} stroke="#1d5580" strokeWidth="1" />)}
          {ribs.map((r, n) => (
            <g key={n}>
              <path d={r.d} fill={f.rib} />
              <path d={r.hi} fill="none" stroke={f.hi} strokeWidth={Math.max(1, R * 0.0022)} />
              <ellipse cx={r.x} cy={r.y + r.r * 0.3} rx={r.rx} ry={r.r * 1.05} fill={f.rib} stroke="#1d5580" strokeWidth="1.2" />
              <ellipse cx={r.x} cy={r.y + r.r * 0.3} rx={r.rx * 0.5} ry={r.r * 0.52} fill="none" stroke={f.pan} strokeWidth="1.4" />
            </g>
          ))}
        </g>
      ))}
      <g fill="none" stroke="#174a73" strokeWidth="1.1" opacity=".3">{courses.map((d, i) => <path key={i} d={d} />)}</g>
      {ridges.map((r, i) => (
        <g key={i}>
          <path d={r.d} fill="#8fcdf2" stroke="#1d5580" strokeWidth="1.4" strokeLinejoin="round" />
          <path d={r.mid} fill="none" stroke="#3b8cc7" strokeWidth={Math.max(1.4, R * 0.0035)} />
          <circle cx={r.end[0]} cy={r.end[1]} r={r.r} fill="#8fcdf2" stroke="#1d5580" strokeWidth="1.4" />
          <circle cx={r.end[0]} cy={r.end[1]} r={r.r * 0.45} fill="#3b8cc7" />
        </g>
      ))}

      {/* 花台、龍柏、草地 */}
      {[-1, 1].map((d) => {
        const x0 = d < 0 ? 0 : cols[2] + colW / 2;
        const x1 = d < 0 ? cols[1] - colW / 2 : w;
        const n = Math.max(1, Math.floor((x1 - x0) / (shrub * 0.62)));
        return x1 - x0 > 8 ? (
          <g key={d}>
            {Array.from({ length: n }, (_, i) => {
              const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
              const t = shrub * (0.8 + ((i * 7 + (d > 0 ? 3 : 0)) % 5) * 0.07);
              const y = ground - planter + 4;
              const b = shrub * 0.27;
              return (
                <g key={i}>
                  <path d={`M${x} ${y - t}C${x + b * 0.9} ${y - t * 0.62} ${x + b * 1.15} ${y - t * 0.2} ${x + b * 0.72} ${y}H${x - b * 0.72}C${x - b * 1.15} ${y - t * 0.2} ${x - b * 0.9} ${y - t * 0.62} ${x} ${y - t}Z`} fill="#34523a" />
                  <path d={`M${x} ${y - t}C${x - b * 0.9} ${y - t * 0.62} ${x - b * 1.15} ${y - t * 0.2} ${x - b * 0.72} ${y}H${x - b * 0.1}C${x - b * 0.5} ${y - t * 0.3} ${x - b * 0.3} ${y - t * 0.6} ${x} ${y - t}Z`} fill="#567a4b" />
                </g>
              );
            })}
            <rect x={x0} y={ground - planter} width={x1 - x0} height={planter} fill="url(#brick)" />
            <rect x={x0} y={ground - planter} width={x1 - x0} height="4" fill="#ddd5c4" />
          </g>
        ) : null;
      })}
      <rect y={ground} width={w} height={h - ground} fill="#d2cdbd" />
      <rect y={ground + (h - ground) * 0.42} width={w} height={h} fill="#8d9a50" />
      <rect y={ground + (h - ground) * 0.42} width={w} height="3" fill="#6f7c3d" />
    </svg>
  );
});
