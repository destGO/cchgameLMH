import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { LEVELS, rankOf } from "../data/levels";
import { onButton, useKeys } from "../hooks/useKeys";
import { isOpen, litCount, totalOf, type Save } from "../lib/save";
import { sound } from "../lib/sound";
import { cn } from "../utils/cn";
import { Lantern, MiniLamp } from "./Lantern";
import { Pavilion, pavilionGeo } from "./Pavilion";
import { Button, Icon, Key, Num } from "./ui";
import { crowdPhoto, faceOf, otherPhoto, thingPhoto } from "../lib/photos";

/** 每一關在門裡示範的照片 */
const TEASE = [faceOf("moody"), faceOf("douglas"), faceOf("elliott"), thingPhoto("horn"), faceOf("chen"), otherPhoto("lian-1912"), crowdPhoto("waiting"), otherPhoto("gao-class")];

export function Gate({ save, at, onPick, onEnter, onAlbum, onMute, asleep }: {
  save: Save; at: number; onPick: (n: number) => void; onEnter: () => void; onAlbum: () => void; onMute: () => void; asleep: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, eave: 0 });
  const L = LEVELS[at - 1];
  const open = isOpen(save, at);
  const best = save.best[at];
  const lit = litCount(save);

  useLayoutEffect(() => {
    const read = () => {
      if (!root.current || !row.current) return;
      const next = { w: root.current.clientWidth, h: root.current.clientHeight, eave: row.current.offsetTop };
      setBox((b) => (b.w === next.w && b.h === next.h && b.eave === next.eave ? b : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(root.current!);
    ro.observe(row.current!);
    return () => ro.disconnect();
  }, []);

  /** 目前有焦點的燈籠；方向鍵換燈時，焦點跟著走 */
  const focused = () => (document.activeElement?.classList.contains("lantern") ? (document.activeElement as HTMLElement) : null);
  const move = (d: number) => {
    const n = ((at - 1 + d + 8) % 8) + 1;
    onPick(n);
    sound.step();
    if (focused()) row.current?.querySelector<HTMLElement>(`[data-n="${n}"]`)?.focus();
  };
  useKeys((e) => {
    if (e.code === "ArrowRight" || e.code === "KeyD") { move(1); return true; }
    if (e.code === "ArrowLeft" || e.code === "KeyA") { move(-1); return true; }
    const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
    if (n) { onPick(Number(n[1])); sound.step(); return true; }
    if (!e.repeat && (e.code === "Enter" || e.code === "Space") && (focused() ? focused()!.dataset.n === String(at) : !onButton())) { if (open) onEnter(); return true; }
    return false;
  }, !asleep);

  const geo = pavilionGeo(box.w, box.h, box.eave);
  return (
    <main ref={root} className="gate" inert={asleep}>
      <Pavilion w={box.w} h={box.h} eaveY={box.eave} />
      <h1 className="sr-only">歷史人物辨識遊戲</h1>

      <header className="gate-top">
        <p className="leading-tight">
          <span className="block text-[14px] md:text-[15px]">{rankOf(lit)}</span>
          <span className="flex items-baseline gap-1 text-[22px] font-bold md:text-[26px]"><Num value={totalOf(save)} /><span className="text-[14px] font-normal">分</span></span>
        </p>
        <div className="flex gap-2">
          <button type="button" className="icon-btn on-sky" onClick={onAlbum} aria-label="人物名冊">{Icon.book}</button>
          <button type="button" className="icon-btn on-sky" onClick={onMute} aria-label={save.mute ? "開啟聲音" : "關閉聲音"} aria-pressed={save.mute}>{Icon.sound(!save.mute)}</button>
        </div>
      </header>

      <div ref={row} className="lanterns" role="group" aria-label="選擇關卡">
        {LEVELS.map((l) => {
          const state = save.best[l.n] ? "lit" : isOpen(save, l.n) ? "open" : "shut";
          return (
            <button key={l.n} type="button" data-n={l.n} className={cn("lantern", l.n === at && "is-at")} aria-pressed={l.n === at}
              aria-label={`第 ${l.n} 關 ${l.name}${state === "lit" ? "，已點亮" : state === "shut" ? "，尚未開放" : ""}`}
              onClick={() => { if (l.n === at && open) onEnter(); else { onPick(l.n); sound.step(); } }}>
              <Lantern char={l.char} state={state} className="h-full w-full" />
            </button>
          );
        })}
      </div>

      <section className="door" style={{ width: Math.min(geo.bay - 6, 520) }} aria-live="polite">
        <p className="sign">彰化基督教醫院院史館</p>
        <div className="arch">
          <div className="tease-box">
            <div key={at} className="tease" data-wide={at === 7 || undefined} data-slide={at === 7 || at === 4 || undefined}
              style={{ "--rx": `${L.beam * 100}%`, "--ry": `${L.beam * (at === 7 ? 170 : 80)}%` } as CSSProperties} aria-hidden="true">
              <img src={TEASE[at - 1]} alt="" draggable={false} />
              {open && <img src={TEASE[at - 1]} alt="" draggable={false} className="lit" />}
            </div>
          </div>
          <h2 className="mt-2 flex items-baseline gap-2.5 whitespace-nowrap">
            <span className="text-[15px] text-[#cfcbbd]">第 {L.n} 關</span>
            <span className="font-kai text-[clamp(28px,5vh,44px)] leading-none font-bold">{L.name}</span>
          </h2>
          <p className="mt-2 max-w-[17em] keep text-center text-[16px] leading-snug text-balance">{open ? L.pitch : "先點亮前一盞燈，這一關就會開放。"}</p>
          <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 text-[14px] text-[#cfcbbd]">
            <span>{L.rounds} 題</span>{L.plates > 0 && <span>{L.plates} 選 1</span>}<span>每題 {L.seconds} 秒</span>
          </p>
          <div className="mt-3 flex w-full flex-col items-center gap-2">
            {best && (
              <p className="flex items-center gap-2 text-[14px] text-[#f0bb4b]">
                <span>最佳 <Num value={best.score} /></span>
                <span className="flex" role="img" aria-label={`剩 ${best.lamps} 盞燈過關`}>{[0, 1, 2].map((n) => <MiniLamp key={n} on={n < best.lamps} />)}</span>
              </p>
            )}
            <Button onClick={onEnter} disabled={!open} className="w-full max-w-[260px] text-[19px]">{open ? "入館" : "尚未開放"}{open && <Key>Enter</Key>}</Button>
          </div>
        </div>
      </section>
      <p className="gate-keys"><Key>←</Key><Key>→</Key>選燈籠</p>
    </main>
  );
}
