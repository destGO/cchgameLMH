import { useState } from "react";
import { PEOPLE, THINGS, personOf, type PersonId } from "../data/people";
import { useKeys } from "../hooks/useKeys";
import { faceOf, thingPhoto } from "../lib/photos";
import { cn } from "../utils/cn";
import { Icon, Mount } from "./ui";

const entry = (sid: number) => `https://cchhmuseum.org/archive/detail.php?sid=${sid}`;

export function Album({ met, onClose }: { met: PersonId[]; onClose: () => void }) {
  const [at, setAt] = useState<PersonId | null>(PEOPLE.find((p) => met.includes(p.id))?.id ?? null);
  useKeys((e) => { if (e.code === "Escape") { onClose(); return true; } return false; });
  const p = at ? personOf[at] : null;
  const t = at ? THINGS.find((x) => x.who === at) : null;

  return (
    <div className="album" role="dialog" aria-modal="true" aria-label="人物名冊">
      <header className="strip">
        <h2 className="font-kai text-[26px] font-bold">人物名冊</h2>
        <p className="text-[15px] text-[#cfcbbd]">認得 {met.length} / {PEOPLE.length}</p>
        <button type="button" autoFocus className="icon-btn ml-auto" onClick={onClose} aria-label="關閉">{Icon.close}</button>
      </header>
      <div className="album-body">
        <section className="album-card" aria-live="polite">
          {p ? (
            <div className="flex gap-4 md:block">
              <div className="shrink-0"><div className="md:hidden"><Mount src={faceOf(p.id)} width={104} height={130} /></div><div className="hidden md:block"><Mount src={faceOf(p.id)} width={208} height={260} /></div></div>
              <div className="min-w-0 md:mt-5">
                <h3 className="font-kai text-[30px] leading-tight font-bold md:text-[38px]">{p.name}</h3>
                {p.latin && <p className="text-[15px] leading-snug text-[#cbd6cd]">{p.latin}</p>}
                <p className="text-[15px] leading-snug text-[#cbd6cd]">{p.role}{p.years && `　${p.years}`}</p>
                <p className="mt-2 hidden text-[17px] leading-[1.75] text-pretty md:block">{p.story}</p>
              </div>
            </div>
          ) : <p className="text-[17px] leading-relaxed">在遊戲裡認出一個人，他的故事就會收進這本名冊。</p>}
          {p && <p className="mt-3 text-[16px] leading-[1.7] text-pretty md:hidden">{p.story}</p>}
          {p && t && (
            <div className="mt-4 flex items-start gap-3 border-t border-white/20 pt-4">
              <Mount src={thingPhoto(t.id)} shape="slide" width={64} height={80} />
              <p className="min-w-0 flex-1 text-[15px] leading-relaxed text-[#e0e6df]"><strong className="font-kai block text-[19px] text-white">{t.title}</strong>{t.story}</p>
            </div>
          )}
          {p && <p className="mt-4 text-[14px]"><a href={entry(p.sid)} target="_blank" rel="noreferrer">看館藏原始資料</a></p>}
        </section>
        <section className="min-w-0">
          <ul className="album-grid">
            {PEOPLE.map((x) => {
              const known = met.includes(x.id);
              return (
                <li key={x.id}>
                  <button type="button" disabled={!known} aria-pressed={at === x.id} aria-label={known ? x.name : `第 ${x.since} 關的人物，還沒認出`} className={cn("album-item", at === x.id && "is-at")} onClick={() => setAt(x.id)}>
                    <span className="block aspect-[4/5] w-full bg-[#151412] p-[4%]"><img src={faceOf(x.id)} alt="" className={cn("h-full w-full object-cover", !known && "opacity-[.13] blur-[3px]")} style={{ clipPath: "ellipse(50% 50%)" }} /></span>
                    <span className="mt-1.5 block font-kai text-[16px] leading-tight font-bold whitespace-nowrap md:text-[21px]">{known ? x.name : <span className="font-sans text-[14px] font-normal">第 {x.since} 關</span>}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-[44em] text-[14px] leading-[1.75] text-[#151412]">
            人物照片與故事整理自<a href="https://cchhmuseum.org/archive/index.php" target="_blank" rel="noreferrer">彰基文史博物館文史資料庫</a>與<a href="https://tcmb.culture.tw/" target="_blank" rel="noreferrer">國家文化記憶庫</a>，典藏單位為彰基文史博物館。文物照片採 CC BY-NC 授權，僅供非商業使用。人物照片經過裁切，並統一轉為單色。
          </p>
        </section>
      </div>
    </div>
  );
}
