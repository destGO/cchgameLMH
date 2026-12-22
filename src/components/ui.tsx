import type { ComponentProps, ReactNode, Ref } from "react";
import { cn } from "../utils/cn";

/** 每個數字等寬，分數跳動時不會左右晃 */
export function Num({ value, className }: { value: number; className?: string }) {
  const text = Math.round(value).toLocaleString("en-US");
  return (
    <span className={cn("num", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{[...text].map((c, i) => (c === "," ? <b key={i}>,</b> : <i key={i}>{c}</i>))}</span>
    </span>
  );
}
export const numHtml = (v: number) => [...Math.round(v).toLocaleString("en-US")].map((c) => (c === "," ? "<b>,</b>" : `<i>${c}</i>`)).join("");

export function Button({ tone = "red", className, children, ref, ...rest }: ComponentProps<"button"> & { tone?: "red" | "stone" | "ghost"; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button type="button" ref={ref} className={cn("btn", `btn-${tone}`, className)} {...rest}>
      {children}
    </button>
  );
}

export const Key = ({ children }: { children: ReactNode }) => <kbd className="key">{children}</kbd>;

const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "square", strokeLinejoin: "miter" } as const;
export const Icon = {
  sound: (on: boolean) => (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M4 9.500h4l5-4.500v14l-5-4.500H4z" {...P} />
      {on ? <path d="M16.500 9c1.300 1.800 1.300 4.200 0 6M19 6.500c2.700 3.200 2.700 7.800 0 11" {...P} /> : <path d="M17 9.500l5 5M22 9.500l-5 5" {...P} />}
    </svg>
  ),
  book: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M5 3.500h14v17H5zM8.500 3.500v17" {...P} /><circle cx="14" cy="10" r="2.200" {...P} /><path d="M10.800 16.500c.6-2.300 5.800-2.300 6.400 0" {...P} />
    </svg>
  ),
  pause: <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path d="M8.500 5v14M15.500 5v14" {...P} strokeWidth="3" /></svg>,
  close: <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path d="M5.500 5.500l13 13M18.500 5.500l-13 13" {...P} strokeWidth="2.400" /></svg>,
  back: <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path d="M14.500 5l-7 7 7 7" {...P} strokeWidth="2.600" /></svg>,
};

/** 相框：人像用橢圓裱框，文物與合照用幻燈片框 */
export function Mount({ src, shape = "oval", width, height, dim, alt = "", imgRef, children, className }: {
  src: string; shape?: "oval" | "slide"; width: number; height: number; dim?: boolean; alt?: string;
  imgRef?: Ref<HTMLImageElement>; children?: ReactNode; className?: string;
}) {
  const pad = Math.max(3, Math.min(14, width * 0.03));
  return (
    <div className={cn("mount", className)} style={{ width, height, padding: pad }}>
      <img ref={imgRef} src={src} alt={alt} draggable={false} className={cn("block h-full w-full select-none", dim && "brightness-[.22]")}
        style={shape === "oval" ? { clipPath: "ellipse(50% 50%)", objectFit: "cover" } : { borderRadius: Math.min(14, width * 0.03), objectFit: "cover" }} />
      {shape === "oval" && <span className="pointer-events-none absolute border border-[#f5f4ec]/45" style={{ inset: pad * 0.42, borderRadius: "50%" }} />}
      {children}
    </div>
  );
}
