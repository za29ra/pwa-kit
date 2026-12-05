/**
 * `ui` v0.6.0 から移したモジュールが、`ui` と同じ値を読み書きするか。
 * アプリが `ui` から乗り換えても、保存した値と index.html に埋めたスクリプトがそのまま使えるように。
 * `ui` v1.0.0 で `ui/auth`・`ui/theme`・`ui/storage` が消える前に、このテストごと devDependencies の `ui` を外す
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as uiAuth from "ui/auth";
import * as uiStorage from "ui/storage";
import * as uiTheme from "ui/theme";
import * as auth from "../src/auth.ts";
import * as storage from "../src/storage.ts";
import * as theme from "../src/theme.ts";

/** 書かれたキーと値を順に記録する storage */
function recording(init: Record<string, string> = {}) {
  const data = { ...init };
  const writes: [string, string][] = [];
  const s: storage.StorageLike = {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
      writes.push([k, v]);
    },
  };
  return { s, writes };
}

/** 投げたエラーの文言（投げなければ null） */
function thrown(f: () => unknown): string | null {
  try {
    f();
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

test("appKey は ui と同じキーを作り、不正なアプリ名では同じ文言で投げる", () => {
  assert.equal(storage.appKey("demo", "x"), uiStorage.appKey("demo", "x"));
  const err = thrown(() => storage.appKey("Demo", "x"));
  assert.ok(err);
  assert.equal(err, thrown(() => uiStorage.appKey("Demo", "x")));
});

test("themeKey と themeBootScript は ui と一字一句同じ", () => {
  assert.equal(theme.themeKey("demo"), uiTheme.themeKey("demo"));
  assert.equal(theme.themeBootScript("demo"), uiTheme.themeBootScript("demo"));
});

test("saveThemePrefs が書くキーと値は ui と同じ", () => {
  const prefs = { mode: "dark", light: "latte", dark: "mocha" } as const;
  const mine = recording();
  const theirs = recording();
  theme.saveThemePrefs("demo", () => mine.s, prefs);
  uiTheme.saveThemePrefs("demo", () => theirs.s, prefs);
  assert.equal(mine.writes.length, 1);
  assert.deepEqual(mine.writes, theirs.writes);
});

test("同じ保存値から、loadThemePrefs は ui と同じ設定を読む", () => {
  const saved = [
    JSON.stringify({ mode: "light", light: "latte", dark: "frappe" }),
    JSON.stringify({ mode: "nope", light: "unknown" }),
    "not json",
  ];
  for (const raw of saved) {
    const init = { "demo.theme": raw };
    assert.deepEqual(theme.loadThemePrefs("demo", () => recording(init).s), uiTheme.loadThemePrefs("demo", () => recording(init).s), raw);
  }
});

test("reloadOnce が書くキーと値は ui と同じ（demo.reloadedAt）", () => {
  const mine = recording();
  const theirs = recording();
  auth.reloadOnce("demo", () => mine.s, 123, () => {});
  uiAuth.reloadOnce("demo", () => theirs.s, 123, () => {});
  assert.deepEqual(mine.writes, [["demo.reloadedAt", "123"]]);
  assert.deepEqual(mine.writes, theirs.writes);
});
