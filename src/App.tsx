import { useCallback, useEffect, useState } from "react";
import { Album } from "./components/Album";
import { Gate } from "./components/Gate";
import { Guide } from "./components/Guide";
import { Play, type Outcome } from "./components/Play";
import { Result } from "./components/Result";
import { useKeys } from "./hooks/useKeys";
import { isOpen, readSave, writeSave, type Save } from "./lib/save";
import { setMuted, sound } from "./lib/sound";

type Screen =
  | { at: "gate" }
  | { at: "guide" }
  | { at: "play"; run: number }
  | { at: "result"; o: Outcome; record: boolean };

export default function App() {
  const [save, setSave] = useState<Save>(readSave);
  const [screen, setScreen] = useState<Screen>({ at: "gate" });
  const [level, setLevel] = useState(() => { for (let n = 1; n <= 8; n++) if (!save.best[n] && isOpen(save, n)) return n; return 1; });
  const [album, setAlbum] = useState(false);
  /** 從大門走進館內的瞬間，大門留在底下當背景 */
  const [entering, setEntering] = useState(false);

  useEffect(() => { writeSave(save); setMuted(save.mute); }, [save]);
  const mute = useCallback(() => setSave((s) => ({ ...s, mute: !s.mute })), []);
  useKeys((e) => { if (e.code === "KeyM" && !e.repeat) { mute(); return true; } return false; });

  const enter = () => {
    sound.step();
    setEntering(true);
    setScreen({ at: "guide" });
    window.setTimeout(() => setEntering(false), 750);
  };
  const start = () => { sound.click(); setScreen({ at: "play", run: Date.now() }); };
  const done = (o: Outcome) => {
    const old = save.best[level];
    const record = o.cleared && (!old || o.score > old.score);
    setSave((s) => ({
      ...s,
      met: [...new Set([...s.met, ...o.log.filter((r) => r.hit).map((r) => r.who)])],
      best: record ? { ...s.best, [level]: { score: o.score, lamps: Math.max(o.lamps, old?.lamps ?? 0) } } : s.best,
    }));
    setScreen({ at: "result", o, record: record && !!old });
  };
  const home = () => {
    const next = level < 8 && save.best[level] && !save.best[level + 1] ? level + 1 : level;
    setLevel(next);
    setScreen({ at: "gate" });
  };

  return (
    <>
      {(screen.at === "gate" || entering) && (
        <Gate save={save} at={level} onPick={setLevel} onEnter={enter} onAlbum={() => setAlbum(true)} onMute={mute} asleep={album || screen.at !== "gate"} />
      )}
      {screen.at === "guide" && (
        <div className={entering ? "walk-in" : undefined}>
          <Guide key={level} level={level} onStart={start} onBack={() => setScreen({ at: "gate" })} />
        </div>
      )}
      {screen.at === "play" && (
        <Play key={screen.run} level={level} muted={save.mute} onMute={mute} onDone={done} onQuit={() => setScreen({ at: "gate" })} onRetry={start} />
      )}
      {screen.at === "result" && (
        <Result level={level} o={screen.o} record={screen.record} onNext={() => { setLevel(level + 1); setScreen({ at: "guide" }); }} onRetry={start} onGate={home} />
      )}
      {album && <Album met={save.met} onClose={() => setAlbum(false)} />}
    </>
  );
}
