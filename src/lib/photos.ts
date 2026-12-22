import type { PersonId } from "../data/people";

const load = (m: Record<string, string>) =>
  Object.fromEntries(Object.entries(m).map(([k, url]) => [k.split("/").pop()!.replace(".webp", ""), url]));

const faces = load(import.meta.glob<string>("../assets/faces/*.webp", { eager: true, query: "?url", import: "default" }));
const things = load(import.meta.glob<string>("../assets/things/*.webp", { eager: true, query: "?url", import: "default" }));
const crowds = load(import.meta.glob<string>("../assets/crowds/*.webp", { eager: true, query: "?url", import: "default" }));

export const faceOf = (id: PersonId) => faces[id];
export const otherPhoto = (id: string) => faces[id];
export const thingPhoto = (id: string) => things[id];
export const crowdPhoto = (id: string) => crowds[id];
