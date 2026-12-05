# pwa-kit

個人用の PWA 群（Preact + Vite）で共有する、見た目を持たない PWA の処理（Service Worker・Web Push・新しい版の知らせ・テーマの選択と保存・ログイン切れ・下へ引く操作の判定など）。見た目（トークン・部品）は [`ui`](https://github.com/za29ra/ui) に置き、`pwa-kit` はその上に乗る。

決まりは [DESIGN.md](DESIGN.md)。

## 配り方

- アプリは git の依存として読む: `"pwa-kit": "github:za29ra/pwa-kit#v<版>"`。
- **npm のレジストリにある `pwa-kit` は別の人のパッケージで、このリポジトリとは関係ない。** 名前がぶつかるので、`pnpm add pwa-kit` のように版の指定だけで入れない。必ず上の git の指定で入れる（`ui` も同じ）。
- **タグには、ビルドした `dist/`（`.js` と `.d.ts`）をコミットする。** Node は `node_modules` の中の `.ts` の型を除去しない（`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`）ので、アプリの `node --test` が読めない。pnpm は依存の build スクリプトを既定で走らせないので、`prepare` には頼らない。CI は、コミットした `dist/` が `src/` から作ったものと同じかを確かめる。
- `package.json` の `exports` で、モジュールを `pwa-kit/<名前>` として出す（一覧は DESIGN.md 1 章）。モジュールを足したら、ここにも足す。
- `package.json` の `files` に `dist` と `DESIGN.md` を入れる（pnpm は git の依存を pack してから入れるので、`files` が無いと `.gitignore` に入れたものが落ちる）。
- `preact` と `ui` は `peerDependencies` にしている（`dependencies` にすると 2 つ読まれ、Preact のフックが壊れる）。アプリは自分の依存に `preact` と `ui` を入れておく。
  - `ui` は git の指定（`github:za29ra/ui#v0.6.0`）で書いている。pnpm はこの形で版を比べないので、`ui` のほかの版を使うアプリでも警告は出ない。
  - semver の範囲（`>=0.7.0` など）にはしない。`ui` が入っていないと、npm にある別の人のパッケージ `ui` を取りに行くため。
  - `pwa-kit` が `ui` から読むのは `ui/storage`（v0.3.0 からある）だけ。

## 版

- `v<major>.<minor>.<patch>`。export を変える・消すのは major。足すのは minor。
- push したタグは動かさず、付け直さない。直すときは次の patch を出す。lockfile にはタグが指すコミットの tarball の URL と integrity が入るので、タグを動かすと、新しく入れた人と食い違う。
- v0.1.0: `ui` v0.6.0 から、見た目を持たない PWA の処理（DESIGN.md 1 章の 15 個）を移した。localStorage のキーと `themeBootScript` の出力は `ui` と同じ。

## pnpm の `minimumReleaseAge`

git の依存にはかからない。作ったばかりのタグでも `pnpm add pwa-kit@github:za29ra/pwa-kit#v<版>` で入る。

## 確かめ方

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm build && git diff --exit-code dist
```
