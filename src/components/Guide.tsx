import { useEffect, useRef } from "react";
import { LEVELS } from "../data/levels";
import { PEOPLE, THINGS, personOf } from "../data/people";
import { onButton, useKeys } from "../hooks/useKeys";
import { useSize } from "../hooks/useSize";
import { faceOf, thingPhoto } from "../lib/photos";
import { Button, Icon, Key, Mount } from "./ui";
import { MuralWall } from "./Walls";

/** 熄燈前先看一遍。沒看過的臉不會直接考。 */
export function Guide({ level, onStart, onBack }: { level: number; onStart: () => void; onBack: () => void }) {
  const L = LEVELS[level - 1];
  const stage = useRef<HTMLDivElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const { w, h } = useSize(stage);
  const things = level === 4;
  const all = L.guide.length === 0;
  const people = all ? PEOPLE.map((p) => p.id) : L.guide;
  const n = people.length;

  const wide = w > 760;
  const cols = all ? (wide ? 10 : 5) : wide ? n : n <= 4 ? 2 : n <= 6 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const caption = all ? (wide ? 30 : 24) : n > 6 ? (wide ? 62 : 30) : wide ? 74 : 50;
  const padX = wide ? (all ? 200 : 150) : 36, padY = wide ? 110 : 58, gap = wide ? 28 : all ? 8 : 14;
  const cell = Math.min((w - padX - gap * (cols - 1)) / cols, ((h - padY - gap * (rows - 1)) / rows - caption) * 0.8, 290);
  const pw = Math.max(40, cell);
  const nameSize = Math.min(27, Math.max(all ? 14 : 15, pw * (all ? 0.2 : 0.25)));

  useKeys((e) => {
    if (e.code === "Escape") { onBack(); return true; }
    if (!e.repeat && (e.code === "Enter" || e.code === "Space") && !onButton()) { onStart(); return true; }
    return false;
  });
  useEffect(() => { go.current?.focus({ preventScroll: true }); }, []);

  return (
    <main className="room">
      <header className="strip">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="回大門">{Icon.back}</button>
        <h1 className="flex items-baseline gap-2.5"><span className="text-[15px] text-[#cfcbbd]">第 {L.n} 關</span><span className="font-kai text-[24px] font-bold md:text-[28px]">{L.name}</span></h1>
      </header>
      <div ref={stage} className="stage">
        <MuralWall w={w} h={h} plain />
        {w > 0 && (
          <ul className="absolute inset-0 mx-auto flex flex-wrap content-center justify-center" style={{ width: cols * (pw + gap) + 2, gap, paddingTop: wide ? 44 : 18 }}>
            {people.map((id) => {
              const p = personOf[id];
              const t = things ? THINGS.find((x) => x.who === id)! : null;
              return (
                <li key={id} className="text-center text-[#151412]" style={{ width: pw }}>
                  <Mount src={t ? thingPhoto(t.id) : faceOf(id)} shape={t ? "slide" : "oval"} width={pw} height={pw / 0.8} alt={t ? `${p.name}的${t.title}` : p.name}>
                    {t && <span className="absolute -right-1.5 -bottom-1.5"><Mount src={faceOf(id)} width={pw * 0.4} height={pw * 0.5} /></span>}
                  </Mount>
                  <p className="font-kai leading-tight font-bold whitespace-nowrap" style={{ fontSize: nameSize, marginTop: Math.min(10, pw * 0.05) }}>{p.name}</p>
                  {!all && pw >= 72 && (n <= 6 || wide) && <p className={wide ? "text-[16px] leading-snug whitespace-nowrap" : "text-[14px] leading-snug whitespace-nowrap"}>{t ? t.title : p.role}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <footer className="dado">
        <div className="dado-in guide">
          <div className="min-w-0 flex-1">
            <p className="text-[18px] leading-snug md:text-[22px]">{L.brief}</p>
            <p className="keep mt-1.5 text-[15px] leading-relaxed text-[#cbd6cd] md:text-[16px]">
              <span className="for-keys"><Key>↑</Key> <Key>↓</Key> <Key>←</Key> <Key>→</Key> 或滑鼠移動燈光，{L.plates ? <><Key>1</Key>–<Key>{L.plates}</Key> 選名牌</> : <><Key>Enter</Key> 指認</>}。越快認出，分數越高。</span>
              <span className="for-touch">手指按住照片拖動燈光，{L.plates ? "點名牌作答" : "找到後按「就是這位」"}。越快認出，分數越高。</span>
            </p>
          </div>
          <Button ref={go} onClick={onStart} className="w-full shrink-0 text-[19px] md:w-[230px]">熄燈，開始<Key>Enter</Key></Button>
        </div>
      </footer>
    </main>
  );
}
