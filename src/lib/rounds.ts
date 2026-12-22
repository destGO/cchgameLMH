import { CROWDS, OTHER_PHOTOS, PEOPLE, THINGS, personOf, type Crowd, type OtherPhoto, type Person, type PersonId, type Thing } from "../data/people";
import { LEVELS, type Level } from "../data/levels";

type Base = { key: string; answer: PersonId; options: PersonId[] };
export type Round =
  | (Base & { kind: "face" })
  | (Base & { kind: "other"; photo: OtherPhoto })
  | (Base & { kind: "thing"; thing: Thing })
  | (Base & { kind: "crowd"; crowd: Crowd; spot: Crowd["spots"][number] });

const shuffle = <T,>(xs: readonly T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];

/** 越後面的關卡，越常挑出外貌相近的人當干擾選項 */
function plates(answer: PersonId, count: number, level: number): PersonId[] {
  const who = personOf[answer];
  const strict = Math.min(1, (level - 1) / 4);
  const alike = (p: Person) => p.look.filter((l) => who.look.includes(l)).length;
  const others = PEOPLE.filter((p) => p.id !== answer && p.since <= level)
    .map((p) => ({ id: p.id, w: alike(p) * (0.5 + strict) + Math.random() * (2 - strict) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, count - 1)
    .map((p) => p.id);
  return shuffle([answer, ...others]);
}

const face = (id: PersonId, L: Level): Round => ({ kind: "face", key: `f-${id}`, answer: id, options: plates(id, L.plates, L.n) });
const other = (p: OtherPhoto, L: Level): Round => ({ kind: "other", key: `o-${p.id}`, photo: p, answer: p.who, options: plates(p.who, L.plates, L.n) });
const thing = (t: Thing, L: Level): Round => ({ kind: "thing", key: `t-${t.id}`, thing: t, answer: t.who, options: plates(t.who, L.plates, L.n) });
const crowd = (c: Crowd, avoid: PersonId[] = []): Round => {
  const fresh = c.spots.filter((s) => !avoid.includes(s.who));
  const spot = pick(fresh.length ? fresh : c.spots);
  return { kind: "crowd", key: `c-${c.id}`, crowd: c, spot, answer: spot.who, options: [] };
};
const crowdById = (id: string) => CROWDS.find((c) => c.id === id)!;

export function makeRounds(n: number): Round[] {
  const L = LEVELS[n - 1];
  const fresh = PEOPLE.filter((p) => p.since === n).map((p) => p.id);
  const known = PEOPLE.filter((p) => p.since < n).map((p) => p.id);

  if (n === 4) return shuffle(THINGS).slice(0, L.rounds).map((t) => thing(t, L));

  if (n === 6) {
    // 五個人各出現一次，再從剩下的照片補滿
    const all = shuffle(OTHER_PHOTOS);
    const first = all.filter((p, i) => all.findIndex((q) => q.who === p.who) === i);
    const rest = all.filter((p) => !first.includes(p));
    return shuffle([...first, ...rest].slice(0, L.rounds)).map((p) => other(p, L));
  }

  if (n === 7) {
    // 由人少的合照排到人多的
    const order = [pick(["family-1921", "family-1915"]), "wedding-1947", "ward", "wedding-1912", "wedding-1921", pick(["waiting", "courtyard"])];
    const used: PersonId[] = [];
    return order.map((id) => {
      const r = crowd(crowdById(id), used.slice(-2));
      used.push(r.answer);
      return r;
    });
  }

  if (n === 8) {
    const hard = PEOPLE.filter((p) => p.look.some((l) => l === "glasses" || l === "beard" || l === "cap")).map((p) => p.id);
    const mix: Round[] = [
      ...shuffle(hard).slice(0, 3).map((id) => face(id, L)),
      ...shuffle(OTHER_PHOTOS).slice(0, 2).map((p) => other(p, L)),
      thing(pick(THINGS), L),
      ...shuffle(["wedding-1912", "wedding-1921", "waiting", "courtyard"]).slice(0, 2).map((id) => crowd(crowdById(id))),
    ];
    return shuffle(mix);
  }

  const review = shuffle(known).slice(0, Math.max(0, L.rounds - fresh.length));
  return [...shuffle(fresh), ...review].slice(0, L.rounds).map((id) => face(id, L));
}
