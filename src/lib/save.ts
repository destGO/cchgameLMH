import type { PersonId } from "../data/people";

export interface Save {
  best: Record<number, { score: number; lamps: number }>;
  met: PersonId[];
  mute: boolean;
}

const KEY = "cch-lantern-1";
const empty: Save = { best: {}, met: [], mute: false };

export function readSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<Save>) } : empty;
  } catch {
    return empty;
  }
}

export function writeSave(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 無痕模式或停用儲存時，只保留本次進度 */
  }
}

export const totalOf = (s: Save) => Object.values(s.best).reduce((a, b) => a + b.score, 0);
export const litCount = (s: Save) => Object.keys(s.best).length;
export const isOpen = (s: Save, n: number) => n === 1 || !!s.best[n - 1] || !!s.best[n];
