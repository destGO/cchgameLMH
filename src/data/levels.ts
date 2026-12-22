import type { PersonId } from "./people";

export interface Level {
  n: number;
  /** 燈籠上的字：八盞燈連起來就是遊戲名稱 */
  char: string;
  name: string;
  /** 大門上的一句話 */
  pitch: string;
  /** 熄燈前的說明 */
  brief: string;
  /** 熄燈前先看的人 */
  guide: PersonId[];
  rounds: number;
  plates: number;
  seconds: number;
  /** 光圈半徑佔相框寬度的比例 */
  beam: number;
  /** 照過的地方留下多少餘光（0–1），以及每秒消退多少 */
  glow: number;
  fade: number;
  /** 燈的晃動幅度，佔相框寬度的比例 */
  sway: number;
  /** 找人題的放大鏡半徑，佔合照寬度的比例 */
  lens?: number;
}

export const LEVELS: Level[] = [
  {
    n: 1, char: "歷", name: "來歷", pitch: "故事從這四個人開始。燈光大，時間多。",
    brief: "先記住這四張臉。",
    guide: ["lan", "lian", "moody", "linyc"],
    rounds: 4, plates: 3, seconds: 40, beam: 0.36, glow: 0.6, fade: 0, sway: 0,
  },
  {
    n: 2, char: "史", name: "前史", pitch: "醫院成立之前的四個人，三個都有大鬍子。",
    brief: "三個人都有大鬍子，看清楚差在哪裡。",
    guide: ["douglas", "maxwell", "campbell", "russell"],
    rounds: 5, plates: 4, seconds: 35, beam: 0.3, glow: 0.42, fade: 0.02, sway: 0,
  },
  {
    n: 3, char: "人", name: "護理人", pitch: "照顧病人的五個人，好幾位戴著白頭巾。",
    brief: "白頭巾很像，要看臉。",
    guide: ["arthur", "elliott", "brooking", "holmes", "mumford"],
    rounds: 5, plates: 4, seconds: 32, beam: 0.27, glow: 0.36, fade: 0.06, sway: 0,
  },
  {
    n: 4, char: "物", name: "信物", pitch: "這次照片裡沒有臉，只有他們留下的東西。",
    brief: "記住每件東西是誰的。",
    guide: ["moody", "lian", "lan", "brooking", "dabi", "gao"],
    rounds: 6, plates: 4, seconds: 30, beam: 0.25, glow: 0.3, fade: 0.09, sway: 0,
  },
  {
    n: 5, char: "辨", name: "分辨", pitch: "五個人都戴圓眼鏡，光照到眼鏡沒有用。",
    brief: "五個人都戴圓眼鏡，要找別的特徵。",
    guide: ["little", "cumming", "chen", "lin", "livingston"],
    rounds: 6, plates: 5, seconds: 28, beam: 0.21, glow: 0.24, fade: 0.14, sway: 0,
  },
  {
    n: 6, char: "識", name: "舊識", pitch: "都是你認得的人，但換了一張照片。",
    brief: "等一下是同一批人的另一張照片，年紀和打扮都不同。",
    guide: ["lan", "lian", "dabi", "gao", "elliott"],
    rounds: 6, plates: 5, seconds: 26, beam: 0.2, glow: 0.2, fade: 0.18, sway: 0,
  },
  {
    n: 7, char: "遊", name: "遊走", pitch: "拿放大鏡走進合照，從人群裡找出一個人。",
    brief: "要在合照裡找到他們，先看清楚長相。",
    guide: ["lan", "lian", "dabi", "gao", "moody", "arthur", "campbell"],
    rounds: 6, plates: 0, seconds: 40, beam: 0.14, glow: 0.3, fade: 0.1, sway: 0, lens: 0.105,
  },
  {
    n: 8, char: "戲", name: "壓軸戲", pitch: "所有人、所有照片都可能出現，燈還會晃。",
    brief: "沒有新面孔。前面看過的，都可能出現。",
    guide: [],
    rounds: 8, plates: 6, seconds: 24, beam: 0.19, glow: 0.12, fade: 0.3, sway: 0.075, lens: 0.085,
  },
];

export const LAMPS = 3;
/** 每張照片的底分，隨關卡提高 */
export const baseScore = (n: number) => 400 + n * 100;
export const LAMP_BONUS = 200;

/** 依點亮的燈數給的身分 */
export const rankOf = (lit: number) =>
  lit >= 8 ? "館長" : lit >= 6 ? "館員" : lit >= 4 ? "導覽志工" : lit >= 2 ? "見習導覽" : "訪客";
