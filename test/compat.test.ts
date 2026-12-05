/**
 * `ui` v0.6.0 から移したモジュールが、`ui` と同じ値を出すか。
 * アプリが `ui` から乗り換えても、localStorage のキーと index.html に埋めたスクリプトが変わらないように
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { StorageLike } from "ui/storage";
import * as uiAuth from "ui/auth";
import * as uiTheme from "ui/theme";
import * as auth from "../src/auth.ts";
import * as theme from "../src/theme.ts";

test("themeKey と themeBootScript は ui と一字一句同じ", () => {
  assert.equal(theme.themeKey("demo"), uiTheme.themeKey("demo"));
  assert.equal(theme.themeBootScript("demo"), uiTheme.themeBootScript("demo"));
});

test("auth が使う localStorage のキーは ui と同じ（<app>.reloadedAt）", () => {
  const keys = (reloadOnce: typeof auth.reloadOnce) => {
    const written: string[] = [];
    const storage: StorageLike = { getItem: () => null, setItem: (k) => void written.push(k) };
    reloadOnce("demo", () => storage, 0, () => {});
    return written;
  };
  assert.deepEqual(keys(auth.reloadOnce), ["demo.reloadedAt"]);
  assert.deepEqual(keys(auth.reloadOnce), keys(uiAuth.reloadOnce));
});
