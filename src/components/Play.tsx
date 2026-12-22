import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LAMPS, LAMP_BONUS, LEVELS, baseScore } from "../data/levels";
import { personOf, type PersonId } from "../data/people";
import { onButton, useKeys } from "../hooks/useKeys";
import { useSize } from "../hooks/useSize";
import { crowdPhoto, faceOf, otherPhoto, thingPhoto } from "../lib/photos";
import { makeRounds, type Round } from "../lib/rounds";
import { sound } from "../lib/sound";
import { cn } from "../utils/cn";
import { MiniLamp } from "./Lantern";
import { LampView, type BeamPos } from "./LampView";
import { Button, Icon, Key, Mount, Num, numHtml } from "./ui";
import { Flame, MuralWall } from "./Walls";

export interface LogRow { who: PersonId; hit: boolean; gain: number; src: string; slide: boolean }
export interface Outcome { cleared: boolean; score: number; lamps: number; streak: number; log: LogRow[] }

type Phase = "dark" | "reveal" | "swap";
type Verdict = { hit: boolean; gain: number; why: "hit" | "time" | "lamps" };

const srcOf = (r: Round) =>
  r.kind === "face" ? faceOf(r.answer) : r.kind === "other" ? otherPhoto(r.photo.id) : r.kind === "thing" ? thingPhoto(r.thing.id) : crowdPhoto(r.crowd.id);

export function Play({ level, muted, onMute, onDone, onQuit, onRetry }: {
  level: number; muted: boolean; onMute: () => void; onDone: (o: Outcome) => void; onQuit: () => void; onRetry: () => void;
}) {
  const L = LEVELS[level - 1];
  const [rounds] = useState(() => makeRounds(level));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("dark");
  const [lamps, setLamps] = useState(LAMPS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrong, setWrong] = useState<PersonId[]>([]);
  const [hint, setHint] = useState(false);
  const [miss, setMiss] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [paused, setPaused] = useState(false);

  const round = rounds[i];
  const who = personOf[round.answer];
  const isCrowd = round.kind === "crowd";

  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const pos = useRef<BeamPos>({ rx: 0.5, ry: 0.9 });
  const time = useRef(0);
  const cut = useRef(1);
  const potEl = useRef<HTMLSpanElement>(null);
  const fuseEl = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const log = useRef<LogRow[]>([]);
  const best = useRef(0);
  /** 這題已有結果，擋掉同一瞬間的重複判定 */
  const settled = useRef(false);
  const { w, h } = useSize(stage);

  // 相框大小：留出燈罩的位置，其餘盡量放大
  const ratio = isCrowd ? round.crowd.ratio : 0.8;
  const headroom = h < 340 ? 34 : 64;
  const maxH = Math.max(120, h - headroom - 18);
  const maxW = w > 760 ? w - Math.min(108, w * 0.068) - 48 : w - 34;
  const fw = Math.max(80, Math.min(maxW, maxH * ratio, isCrowd ? 1080 : 560));
  const fh = fw / ratio;

  const base = baseScore(level);
  const pot = useCallback(() => Math.round((base * (1 - 0.75 * Math.min(1, time.current / L.seconds)) * cut.current) / 10) * 10, [base, L.seconds]);

  const finish = useCallback((v: Verdict, left: number) => {
    setVerdict(v);
    setPhase("reveal");
    log.current.push({ who: round.answer, hit: v.hit, gain: v.gain, src: round.kind === "crowd" ? faceOf(round.answer) : srcOf(round), slide: round.kind === "thing" });
    if (v.hit) sound.bell();
    else if (left > 0) sound.click();
  }, [round]);

  const loseLamp = useCallback((why: "time" | "guess") => {
    if (settled.current) return;
    const left = lamps - 1;
    setLamps(left);
    setStreak(0);
    sound.wrong();
    if (why === "time" || left <= 0) {
      settled.current = true;
      finish({ hit: false, gain: 0, why: why === "time" ? "time" : "lamps" }, left);
    }
  }, [lamps, finish]);

  const hit = useCallback(() => {
    if (settled.current) return;
    settled.current = true;
    const clean = wrong.length === 0 && miss === 0;
    const run = clean ? streak + 1 : 1;
    const gain = Math.round((pot() * (1 + Math.min(5, run - 1) * 0.1)) / 10) * 10;
    best.current = Math.max(best.current, run);
    setStreak(run);
    setScore((s) => s + gain);
    finish({ hit: true, gain, why: "hit" }, lamps);
  }, [wrong, miss, streak, pot, finish, lamps]);

  const guess = useCallback((id: PersonId) => {
    if (phase !== "dark" || paused || isCrowd || wrong.includes(id)) return;
    if (id === round.answer) return hit();
    setWrong((x) => [...x, id]);
    cut.current *= 0.5;
    loseLamp("guess");
  }, [phase, paused, isCrowd, wrong, round, hit, loseLamp]);

  const point = useCallback(() => {
    if (phase !== "dark" || paused || round.kind !== "crowd") return;
    const { x, y, r } = round.spot;
    const d = Math.hypot(pos.current.rx - x, (pos.current.ry - y) / round.crowd.ratio);
    if (d <= r) return hit();
    setMiss((m) => m + 1);
    cut.current *= 0.5;
    loseLamp("guess");
  }, [phase, paused, round, hit, loseLamp]);

  const askHint = useCallback(() => {
    if (phase !== "dark" || paused || hint) return;
    setHint(true);
    cut.current *= 0.7;
    sound.step();
  }, [phase, paused, hint]);

  const next = useCallback(() => {
    if (phase !== "reveal") return;
    if (lamps <= 0 || i === rounds.length - 1) {
      const cleared = lamps > 0;
      onDone({ cleared, score: score + (cleared ? lamps * LAMP_BONUS : 0), lamps, streak: best.current, log: log.current });
      return;
    }
    // 先全暗再換照片，才不會在燈還亮著時露餡
    sound.click();
    setPhase("swap");
    window.setTimeout(() => {
      time.current = 0;
      cut.current = 1;
      settled.current = false;
      setI((n) => n + 1);
      setWrong([]);
      setMiss(0);
      setHint(false);
      setVerdict(null);
      setPhase("dark");
    }, 260);
  }, [phase, lamps, i, rounds.length, score, onDone]);

  const lastTick = useRef(0);
  const onFrame = useCallback((dt: number) => {
    time.current += dt;
    const left = Math.max(0, L.seconds - time.current);
    if (potEl.current) potEl.current.innerHTML = numHtml(pot());
    if (fuseEl.current) {
      fuseEl.current.style.setProperty("--left", String(left / L.seconds));
      fuseEl.current.dataset.low = left <= 5 ? "1" : "";
    }
    const sec = Math.ceil(left);
    if (left <= 5 && left > 0 && sec !== lastTick.current) { lastTick.current = sec; sound.tick(); }
    if (left <= 0) loseLamp("time");
  }, [L.seconds, pot, loseLamp]);

  useEffect(() => { sound.horn(); }, []);
  useEffect(() => { if (phase === "reveal") nextBtn.current?.focus({ preventScroll: true }); }, [phase]);
  useEffect(() => {
    const away = () => { if (document.hidden) setPaused(true); };
    document.addEventListener("visibilitychange", away);
    return () => document.removeEventListener("visibilitychange", away);
  }, []);

  useKeys((e) => {
    if (e.code === "Escape" || e.code === "KeyP") { setPaused((p) => !p); return true; }
    if (paused) return false;
    if (phase === "dark") {
      const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (n && !isCrowd) { const id = round.options[Number(n[1]) - 1]; if (id) guess(id); return true; }
      if (e.code === "KeyH") { askHint(); return true; }
      if (isCrowd && !e.repeat && (e.code === "Enter" || e.code === "Space")) { point(); return true; }
      return false;
    }
    if (phase === "reveal" && !e.repeat && (e.code === "Enter" || e.code === "Space") && !onButton()) { next(); return true; }
    return false;
  });

  const spec = useMemo(() => ({
    beam: isCrowd ? L.lens ?? 0.1 : L.beam,
    minBeam: isCrowd ? 48 : 40,
    glow: L.glow, fade: L.fade,
    sway: isCrowd ? L.sway * 0.4 : L.sway,
  }), [L, isCrowd]);

  const clue = round.kind === "crowd" ? round.spot.clue : round.kind === "thing" ? round.thing.clue : who.clue;
  const ask = round.kind === "face" ? "這是誰？" : round.kind === "other" ? "換了一張照片，這是誰？" : round.kind === "thing" ? "這是誰留下的東西？" : null;
  const story = round.kind === "crowd" ? `${round.crowd.caption}${round.spot.note}` : round.kind === "other" ? round.photo.caption : round.kind === "thing" ? round.thing.story : who.story;

  return (
    <main className="room" data-dock={isCrowd ? "crowd" : undefined}>
      <header className="strip">
        <button type="button" className="icon-btn" onClick={() => setPaused(true)} aria-label="暫停">{Icon.pause}</button>
        <p className="flex min-w-0 items-baseline gap-2 whitespace-nowrap">
          <span className="font-kai text-[24px] leading-none md:text-[26px]"><span className="md:hidden">{L.char}</span><span className="hidden md:inline">{L.name}</span></span>
          <span className="text-[15px] text-[#cfcbbd]">{i + 1} / {rounds.length}</span>
        </p>
        <p className="mx-auto flex items-baseline gap-1.5 whitespace-nowrap" title="越快認出，分數越高">
          <span className="hidden text-[15px] text-[#cfcbbd] sm:inline">這張值</span>
          <Flame className="h-[19px] self-center sm:hidden" />
          <span ref={potEl} className="num text-[24px] font-bold text-[#f0bb4b] md:text-[28px]" aria-hidden="true" />
        </p>
        <div key={lamps} className={cn("flex items-center gap-[3px]", lamps < LAMPS && "lost")} role="img" aria-label={`剩下 ${lamps} 盞燈`}>
          {Array.from({ length: LAMPS }, (_, n) => <MiniLamp key={n} on={n < lamps} />)}
        </div>
        <p className="flex items-baseline justify-end gap-1 whitespace-nowrap md:min-w-[108px] md:gap-1.5">
          <span className="sr-only md:not-sr-only md:text-[15px] md:text-[#cfcbbd]">得分</span>
          <Num value={score} className="text-[20px] font-bold md:text-[24px]" /><span className="text-[14px] text-[#cfcbbd] md:hidden">分</span>
        </p>
      </header>

      <div ref={stage} className={cn("stage", phase === "dark" && !paused && "is-dark")}>
        <div ref={fuseEl} className="fuse" style={{ "--left": 1 } as CSSProperties} hidden={phase !== "dark"}><i /><Flame className="fuse-flame" /></div>
        <MuralWall w={w} h={h} />
        {w > 0 && (
          <div className="absolute left-1/2" style={{ top: headroom + (maxH - fh) / 2, marginLeft: -fw / 2 }}>
            <Mount src={srcOf(round)} shape={round.kind === "crowd" || round.kind === "thing" ? "slide" : "oval"} width={fw} height={fh} imgRef={photo}>
              {phase === "reveal" && round.kind === "crowd" && (
                <span className="spot" style={{ left: `calc(${round.spot.x * 100}%)`, top: `calc(${round.spot.y * 100}%)`, width: Math.max(44, round.spot.r * fw * 2.1) }} />
              )}
            </Mount>
          </div>
        )}
        <LampView stage={stage} photo={photo} mode={phase === "reveal" ? "lit" : phase === "swap" || paused ? "blackout" : "dark"} paused={paused} spec={spec}
          lens={isCrowd ? { src: srcOf(round), zoom: w > 760 ? 1.7 : 2.3 } : null} roundKey={`${i}`} jolt={wrong.length + miss} pos={pos} onFrame={onFrame} onTap={point} />
      </div>

      <footer className="dado">
        {phase !== "reveal" ? (
          <div className="dado-in" key={`q${i}`}>
            <div className="flex min-h-[44px] items-center gap-3">
              {round.kind === "crowd" ? (
                <>
                  {level === 7 && <Mount src={faceOf(round.answer)} width={40} height={50} />}
                  <p className="min-w-0 flex-1 text-[17px] leading-snug md:text-[19px]">
                    找出 <strong className="font-kai text-[26px] font-bold text-[#f0bb4b] md:text-[30px]">{who.name}</strong>
                    {hint ? <span className="block text-[15px] text-[#e9e6da]">{clue}</span> : miss > 0 && <span className="block text-[15px] text-[#e9e6da]">不是這位，再找找看。</span>}
                  </p>
                </>
              ) : (
                <p className="min-w-0 flex-1 text-[17px] leading-snug md:text-[20px]">{hint ? clue : ask}</p>
              )}
              {!hint && (
                <Button tone="ghost" onClick={askHint} className="shrink-0">
                  看線索<span className="text-[14px] text-[#c9d3cb]">−30%</span><Key>H</Key>
                </Button>
              )}
            </div>
            {round.kind === "crowd" ? (
              <Button onClick={point} className="w-full text-[19px] md:mx-auto md:w-[340px]">就是這位<Key>Enter</Key></Button>
            ) : (
              <div className="plates" data-n={round.options.length}>
                {round.options.map((id, n) => (
                  <button key={id} type="button" className="plate" disabled={wrong.includes(id)} onClick={() => guess(id)}>
                    <Key>{n + 1}</Key>
                    <span>{personOf[id].name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : verdict && (
          <div className="dado-in reveal" key={`a${i}`} role="status">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <strong className="font-kai text-[32px] leading-tight font-bold md:text-[42px]">{who.name}</strong>
                <span className="order-last w-full text-[15px] text-[#cbd6cd] md:order-none md:w-auto md:text-[16px]">{who.role}{who.years && `　${who.years}`}</span>
                {verdict.hit ? (
                  <span className="ml-auto flex items-baseline gap-2 whitespace-nowrap text-[15px]">
                    {streak > 1 && <span className="text-[#cbd6cd]">連對 {streak}</span>}
                    <span className="flex items-baseline text-[24px] font-bold text-[#f0bb4b]">+<Num value={verdict.gain} /></span>
                  </span>
                ) : (
                  <span className="ml-auto text-[16px] whitespace-nowrap text-[#ffb3a3]">{verdict.why === "time" ? "時間到" : "燈都熄了"}</span>
                )}
              </p>
              <p className="mt-1.5 text-[16px] leading-[1.65] text-pretty md:text-[17px]">{story}</p>
            </div>
            <Button ref={nextBtn} onClick={next} className="w-full shrink-0 text-[18px] md:w-[168px]">
              {lamps <= 0 || i === rounds.length - 1 ? "看成績" : "下一張"}<Key>Enter</Key>
            </Button>
          </div>
        )}
      </footer>

      {paused && (
        <div className="veil" role="dialog" aria-modal="true" aria-label="暫停">
          <div className="slab">
            <h2 className="font-kai text-[34px] font-bold">暫停</h2>
            <p className="mt-1 mb-5 text-[16px] leading-relaxed text-[#cbd6cd]">離開的話，這一關的分數不會留下。</p>
            <div className="grid gap-3">
              <Button autoFocus onClick={() => setPaused(false)}>繼續<Key>Esc</Key></Button>
              <Button tone="stone" onClick={onRetry}>這關重來</Button>
              <Button tone="stone" onClick={onQuit}>回大門</Button>
              <Button tone="ghost" onClick={onMute}>{Icon.sound(!muted)}{muted ? "開啟聲音" : "關閉聲音"}<Key>M</Key></Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
