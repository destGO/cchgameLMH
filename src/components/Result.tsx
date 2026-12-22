import { useEffect, useRef } from "react";
import { LAMP_BONUS, LEVELS } from "../data/levels";
import { personOf } from "../data/people";
import { onButton, useKeys } from "../hooks/useKeys";
import { useSize } from "../hooks/useSize";
import { sound } from "../lib/sound";
import { Lantern } from "./Lantern";
import type { Outcome } from "./Play";
import { Button, Key, Mount, Num } from "./ui";
import { PulpitWall } from "./Walls";

export function Result({ level, o, record, onNext, onRetry, onGate }: {
  level: number; o: Outcome; record: boolean; onNext: () => void; onRetry: () => void; onGate: () => void;
}) {
  const L = LEVELS[level - 1];
  const stage = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const { w, h } = useSize(stage);
  const last = level === 8;
  const good = o.log.filter((r) => r.hit).length;
  const wide = w > 760;
  const go = !o.cleared ? onRetry : last ? onGate : onNext;

  useEffect(() => {
    if (o.cleared) sound.organ(); else sound.click();
    main.current?.focus({ preventScroll: true });
  }, [o.cleared]);
  useKeys((e) => {
    if (e.code === "Escape") { onGate(); return true; }
    if (e.code === "KeyR") { onRetry(); return true; }
    if (!e.repeat && (e.code === "Enter" || e.code === "Space") && !onButton()) { go(); return true; }
    return false;
  });

  const half = Math.ceil(o.log.length / 2);
  const panel = Math.min(w * 0.5, Math.max(150, h * 0.42));
  const n = o.log.length;
  // 手機：五張以內排一列，六張排 3+3，八張排 4+4
  const per = wide ? (half > 3 ? 2 : Math.min(half, 3)) : n <= 5 ? n : Math.ceil(n / 2);
  const side = wide ? (w - panel) / 2 - 130 : w - 36;
  const gap = wide ? 18 : 8;
  const pw = Math.max(44, Math.min((side - gap * (per - 1)) / per, ((h - (wide ? 150 : h * 0.42)) / Math.ceil((wide ? half : n) / per) - 62) * 0.8, wide ? 170 : 84));
  const Row = ({ rows }: { rows: Outcome["log"] }) => (
    <ul className="grid justify-center" style={{ gridTemplateColumns: `repeat(${Math.min(per, rows.length)}, ${pw}px)`, gap: `${wide ? 16 : 8}px ${gap}px` }}>
      {rows.map((r, n) => (
        <li key={n} className="text-center text-[#151412]" >
          <Mount src={r.src} shape={r.slide ? "slide" : "oval"} width={pw} height={pw / 0.8} dim={!r.hit} />
          <p className="font-kai mx-auto mt-1 w-fit bg-[#eceee7] px-1 text-[15px] leading-tight font-bold whitespace-nowrap md:text-[20px]">{personOf[r.who].name}</p>
          <p className="mx-auto w-fit bg-[#eceee7] px-1 text-[14px] leading-tight whitespace-nowrap">{r.hit ? <>+<Num value={r.gain} /></> : "沒認出"}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <main className="room">
      <header className="strip"><p className="flex items-baseline gap-2.5"><span className="text-[15px] text-[#cfcbbd]">第 {L.n} 關</span><span className="font-kai text-[24px] font-bold md:text-[28px]">{L.name}</span></p></header>
      <div ref={stage} className="stage">
        <PulpitWall w={w} h={h} lit={o.cleared} />
        {w > 0 && (wide ? (
          <div className="absolute inset-0 grid items-center" style={{ gridTemplateColumns: `1fr ${panel}px 1fr`, paddingTop: 40 }}>
            <div className="px-16"><Row rows={o.log.slice(0, half)} /></div>
            <div className="self-start"><Lantern char={L.char} state={o.cleared ? "lit" : "shut"} className="hang mx-auto" /></div>
            <div className="px-16"><Row rows={o.log.slice(half)} /></div>
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-between px-4 pt-[5%] pb-7">
            <Lantern char={L.char} state={o.cleared ? "lit" : "shut"} className="hang" />
            <Row rows={o.log} />
          </div>
        ))}
      </div>
      <footer className="dado">
        <div className="dado-in guide" role="status">
          <div className="min-w-0 flex-1">
            <h1 className="font-kai text-[28px] leading-tight font-bold md:text-[38px]">{o.cleared ? (last ? "八盞燈都亮了" : `第 ${level} 盞燈亮了`) : "燈都熄了"}</h1>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[16px] text-[#cbd6cd]">
              <span className="text-[24px] font-bold text-[#f0bb4b] md:text-[30px]"><Num value={o.score} /> <span className="text-[16px] font-normal">分</span></span>
              {record && <span className="text-[#f0bb4b]">新紀錄</span>}
              <span>認出 {good} / {o.log.length}</span>
              {o.streak > 1 && <span>最多連對 {o.streak}</span>}
              {o.cleared && <span>剩 {o.lamps} 盞燈，加 {o.lamps * LAMP_BONUS} 分</span>}
            </p>
          </div>
          <div className="grid w-full shrink-0 grid-cols-2 gap-2.5 md:w-[330px]">
            <Button ref={main} onClick={go} className="col-span-2 text-[19px]">{!o.cleared ? "再試一次" : last ? "回大門看燈" : `下一關：${LEVELS[level].name}`}<Key>Enter</Key></Button>
            {o.cleared && <Button tone="ghost" onClick={onRetry} className={last ? "col-span-2" : ""}>再玩一次<Key>R</Key></Button>}
            {!(o.cleared && last) && <Button tone="ghost" onClick={onGate} className={o.cleared ? "" : "col-span-2"}>回大門<Key>Esc</Key></Button>}
          </div>
        </div>
      </footer>
    </main>
  );
}
