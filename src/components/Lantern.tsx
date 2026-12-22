import { memo } from "react";

/** 館內天花板的宮燈：黑底反白，上緣一圈紅心。每盞燈一個字，八盞就是遊戲名稱。 */
export const Lantern = memo(function Lantern({ char, state, className }: { char: string; state: "lit" | "open" | "shut"; className?: string }) {
  const pane = state === "lit" ? "#ffeeb4" : state === "open" ? "#dfe5de" : "#8d9891";
  const paneSide = state === "lit" ? "#ffdc82" : state === "open" ? "#bcc7bf" : "#76817a";
  const heart = state === "shut" ? "#7d3a31" : "#d63c2b";
  const H = ({ x, s = 1 }: { x: number; s?: number }) => (
    <path transform={`translate(${x} 47) scale(${s} 1)`} d="M0 11C-9 4-8-4-3.6-4-1.4-4 0-2 0-.6 0-2 1.4-4 3.6-4 8-4 9 4 0 11Z" fill={heart} />
  );
  return (
    <svg viewBox="0 0 120 172" className={className} aria-hidden="true" overflow="visible">
      {state === "lit" && (
        <>
          <circle cx="60" cy="98" r="84" fill="url(#lantern-glow)" />
          <defs>
            <radialGradient id="lantern-glow">
              <stop offset="0" stopColor="#ffe9a6" stopOpacity=".95" />
              <stop offset=".55" stopColor="#ffdf8a" stopOpacity=".42" />
              <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
            </radialGradient>
          </defs>
        </>
      )}
      <path d="M60-90V20" stroke="#1b1512" strokeWidth="2.6" />
      {/* 頂蓋 */}
      <path d="M52 12h16l4 9 32 10q9 1 14-7l-4 15H6L2 24q5 8 14 7l32-10z" fill="#15110f" />
      <path d="M12 39h96l-3 24H15z" fill="#8c2419" />
      <path d="M36 41h48v20H36zM16 41h16v20H18zM88 41h16l-2 20H88z" fill="#15110f" />
      <H x={60} /><H x={25} s={0.62} /><H x={95} s={0.62} />
      {/* 燈身 */}
      <path d="M15 63h90l-5 78H20z" fill="#8c2419" />
      <path d="M18 66h14v72H22.500z" fill={paneSide} />
      <path d="M88 66h14l-4.500 72H88z" fill={paneSide} />
      <path d="M22 80h10v18H23zM88 80h10l-1 18h-9z" fill={pane} />
      <rect x="34" y="66" width="52" height="72" fill="#15110f" />
      {state === "lit" && <rect x="36.500" y="68.500" width="47" height="67" fill="none" stroke="#ffdc82" strokeWidth="1.600" />}
      <text x="60" y="118" textAnchor="middle" fontSize="45" className="font-kai" fill="currentColor" color={state === "shut" ? "#c9cdc6" : "#fdfcf5"}>{char}</text>
      {/* 底框與流蘇 */}
      <path d="M17 141h86l-6 11H23z" fill="#15110f" />
      <path d="M23 152h74v3H23z" fill={heart} />
      {[29, 39, 49, 60, 71, 81, 91].map((x) => <path key={x} d={`M${x} 155v${x === 60 ? 15 : 8}`} stroke="#15110f" strokeWidth="2.200" />)}
    </svg>
  );
});

/** 命數：館內小宮燈 */
export function MiniLamp({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 30" className="h-[26px] w-[21px]" aria-hidden="true">
      {on && <circle cx="12" cy="16" r="12" fill="#ffd76a" opacity=".32" />}
      <path d="M12 0v4M9.500 4h5l1 2.500 6.500 2.500-1 2.500H3L2 9l6.500-2.500z" stroke={on ? "#f1ede2" : "#6d6a64"} strokeWidth="1" fill={on ? "#c23a29" : "#38332f"} />
      <path d="M4.500 11.500h15l-1.200 13h-12.600z" fill={on ? "#ffe9a6" : "#2b2724"} stroke={on ? "#f1ede2" : "#6d6a64"} strokeWidth="1" />
      <path d="M9 11.500h6v13H9z" fill={on ? "#fffaf0" : "#38332f"} />
      <path d="M12 25v4" stroke={on ? "#c23a29" : "#6d6a64"} strokeWidth="1.500" />
    </svg>
  );
}
