# pwa-kit

個人用の PWA 群（Preact + Vite）で共有する、見た目を持たない PWA の処理（Service Worker・Web Push・新しい版の知らせ・テーマの選択と保存・ログイン切れ・下へ引く操作の判定など）。見た目（トークン・部品）は [`ui`](https://github.com/za29ra/ui) に置く。

決まりは [DESIGN.md](DESIGN.md)。

## 配り方

- アプリは git の依存として読む: `"pwa-kit": "github:za29ra/pwa-kit#v<版>"`。
- **npm のレジストリにある `pwa-kit` は別の人のパッケージで、このリポジトリとは関係ない。** 名前がぶつかるので、`pnpm add pwa-kit` のように版の指定だけで入れない。必ず上の git の指定で入れる（`ui` も同じ）。
- **タグには、ビルドした `dist/`（`.js` と `.d.ts`）をコミットする。** Node は `node_modules` の中の `.ts` の型を除去しない（`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`）ので、アプリの `node --test` が読めない。pnpm は依存の build スクリプトを既定で走らせないので、`prepare` には頼らない。CI は、コミットした `dist/` が `src/` から作ったものと同じかを確かめる。
- `package.json` の `exports` で、モジュールを `pwa-kit/<名前>` として出す（一覧は DESIGN.md 1 章）。モジュールを足したら、ここにも足す。
- `package.json` の `files` に `dist` と `DESIGN.md` を入れる（pnpm は git の依存を pack してから入れる。`files` で、配るものを `dist`・`DESIGN.md` と `package.json`・README・LICENSE に絞り、`src`・`test` などを入れない）。
- `preact` は `peerDependencies`（`>=11`）にしている（`dependencies` にすると Preact が 2 つ読まれ、フックが壊れる）。フック（`pwa-kit/use-theme`・`pwa-kit/use-push` など）が `preact/hooks` を読むので、アプリは自分の依存に `preact` を入れておく。
- 実行時の依存は `preact` だけ。`devDependencies` の `ui`（v0.6.0）は、移す前の場所と出力を比べるテスト（`test/compat.test.ts`）だけが読む。

## 版

- `v<major>.<minor>.<patch>`。export を変える・消すのは major。足すのは minor。
- push したタグは動かさず、付け直さない。直すときは次の patch を出す。lockfile にはタグが指すコミットの tarball の URL と integrity が入るので、タグを動かすと、新しく入れた人と食い違う。
- v0.1.0: `ui` v0.6.0 から、見た目を持たない PWA の処理（DESIGN.md 1 章の 16 個）を移した。localStorage のキーと保存する値、`themeBootScript` の出力は `ui` と同じ。`ui` と挙動が違うのは、`authExpired` が本文の無い応答（204・205・304）をログイン切れにしないことだけ。
- v0.1.1: `use-theme` は theme-color に `ui` v0.8.0 のトークン `--background` を読む。無ければ v0.7.0 以前の `--bg` を読むので、`ui` を上げていないアプリもそのまま動く。

## pnpm の `minimumReleaseAge`

git の依存にはかからない。作ったばかりのタグでも `pnpm add pwa-kit@github:za29ra/pwa-kit#v<版>` で入る。

## 確かめ方

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm build && test -z "$(git status --porcelain dist)"
```
