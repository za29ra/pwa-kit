import type { StorageLike } from "./storage.ts";
import { type ResolvedTheme, type ThemePrefs } from "./theme.ts";
export interface ThemeState {
    prefs: ThemePrefs;
    resolved: ResolvedTheme;
    change(next: ThemePrefs): void;
}
/**
 * theme-color に入れる地の色。ui のトークン --background を読み、無ければ（ui v0.7.0 以前）--bg を読む。どちらも無ければ空文字
 */
export declare function themeColor(style: Pick<CSSStyleDeclaration, "getPropertyValue">): string;
export declare function useTheme(app: string, storage: () => StorageLike): ThemeState;
