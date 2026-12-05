/**
 * テーマの設定の状態。描画のたびに <html data-theme> を付け直し、OS の外観の変化に追従する。
 * 属性は描画の中で付ける（effect だと子の描画より後になり、前のテーマの色を一度読んでしまう）。
 * theme-color（Safari の上下の帯の色）は、そのテーマの --background（ui v0.8.0 から。無ければ v0.7.0 以前の --bg）を読んで合わせる
 */
import { useEffect, useState } from "preact/hooks";
import type { StorageLike } from "./storage.ts";
import { DARK_QUERY, loadThemePrefs, resolveTheme, saveThemePrefs, type ResolvedTheme, type ThemePrefs } from "./theme.ts";

export interface ThemeState {
  prefs: ThemePrefs;
  resolved: ResolvedTheme;
  change(next: ThemePrefs): void;
}

/**
 * theme-color に入れる地の色。ui のトークン --background を読み、無ければ（ui v0.7.0 以前）--bg を読む。どちらも無ければ空文字
 */
export function themeColor(style: Pick<CSSStyleDeclaration, "getPropertyValue">): string {
  const background = style.getPropertyValue("--background").trim();
  return background !== "" ? background : style.getPropertyValue("--bg").trim();
}

export function useTheme(app: string, storage: () => StorageLike): ThemeState {
  const [prefs, setPrefs] = useState(() => loadThemePrefs(app, storage));
  const [systemDark, setSystemDark] = useState(() => matchMedia(DARK_QUERY).matches);

  useEffect(() => {
    const mq = matchMedia(DARK_QUERY);
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const resolved = resolveTheme(prefs, systemDark);
  document.documentElement.dataset.theme = resolved.id;
  useEffect(() => {
    const bg = themeColor(getComputedStyle(document.documentElement));
    if (bg !== "") document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
  }, [resolved.id]);

  function change(next: ThemePrefs) {
    setPrefs(next);
    saveThemePrefs(app, storage, next);
  }

  return { prefs, resolved, change };
}
