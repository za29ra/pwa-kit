import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { exports: Record<string, string | { types: string; default: string }> };

/** 出すモジュール（DESIGN.md 1 章） */
const MODULES = ["pwa", "register-sw", "sw-message", "sw", "push", "use-push", "badge", "auth", "version", "update-check", "theme", "use-theme", "dialog-layout", "pull", "settings-text", "storage"];

for (const name of MODULES) {
  test(`pwa-kit/${name} を exports に出し、dist に .js と .d.ts がある`, () => {
    const e = pkg.exports[`./${name}`];
    assert.deepEqual(e, { types: `./dist/${name}.d.ts`, default: `./dist/${name}.js` });
    assert.ok(existsSync(new URL(`../dist/${name}.js`, import.meta.url)), `dist/${name}.js`);
    assert.ok(existsSync(new URL(`../dist/${name}.d.ts`, import.meta.url)), `dist/${name}.d.ts`);
  });
}

test("exports にはこのモジュールだけを出す", () => {
  assert.deepEqual(Object.keys(pkg.exports).sort(), MODULES.map((name) => `./${name}`).sort());
});

test("pwa-kit/sw は DOM と Preact を読まない（Service Worker の iife に入るため）", () => {
  const src = readFileSync(new URL("../src/sw.ts", import.meta.url), "utf8") + readFileSync(new URL("../src/badge.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /from "preact|document\.|window\./);
});

test("src と dist は ui を読まない（実行時の依存は preact だけ）", () => {
  for (const dir of ["src", "dist"]) {
    for (const file of readdirSync(new URL(`../${dir}/`, import.meta.url))) {
      const text = readFileSync(new URL(`../${dir}/${file}`, import.meta.url), "utf8");
      assert.doesNotMatch(text, /from "ui[/"]/, `${dir}/${file}`);
    }
  }
});
