import { useEffect, useRef } from "react";

/** 處理函式回傳 true 代表已處理，會擋下瀏覽器預設行為 */
export function useKeys(handler: (e: KeyboardEvent) => boolean | void, active = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return;
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (ref.current(e)) e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [active]);
}

/** 焦點在按鈕上時，Enter 交給按鈕自己處理，避免觸發兩次 */
export const onButton = () => document.activeElement instanceof HTMLButtonElement || document.activeElement instanceof HTMLAnchorElement;
