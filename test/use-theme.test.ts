import { test } from "node:test";
import assert from "node:assert/strict";
import { themeColor } from "../src/use-theme.ts";

/** getPropertyValue だけを持つ、計算済みのスタイルの代わり */
function style(props: Record<string, string>) {
  return { getPropertyValue: (name: string) => props[name] ?? "" };
}

test("themeColor は --background があればその値を読む", () => {
  assert.equal(themeColor(style({ "--background": " #f7f6f2", "--bg": "#f7f6f2" })), "#f7f6f2");
  assert.equal(themeColor(style({ "--background": "#16181c", "--bg": "#000000" })), "#16181c");
});

test("themeColor は --background が無ければ --bg を読む（ui v0.7.0 以前）", () => {
  assert.equal(themeColor(style({ "--bg": " #eff1f5 " })), "#eff1f5");
  assert.equal(themeColor(style({ "--background": "  ", "--bg": "#1e1e2e" })), "#1e1e2e");
});

test("themeColor はどちらも無ければ空文字", () => {
  assert.equal(themeColor(style({})), "");
});
