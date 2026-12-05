# CLAUDE.md

個人用の PWA 群が共有する、見た目を持たない PWA の処理。見た目（トークン・部品）は `ui` にある。決まりは `DESIGN.md`。

## このリポジトリは public になる

- **秘密の値を置かない**: 鍵・トークン・アカウントの ID・ホスト名・メールアドレス・個人のデータ。コード・テスト・コミットのメッセージのどれにも書かない。
- アプリごとに違う値（VAPID の公開鍵・アプリ名など）は、ここに書かず、使う側から引数で受け取る。
- 使う側のアプリ（private）の名前・Issue・PR・ファイルのパスを、ここのコード・コミット・PR に書かない。

## 変えるとき

- `DESIGN.md` が仕様。モジュールを足す・変えるときは、同じ PR で `DESIGN.md` も直す。
- localStorage のキーと保存する値、`themeBootScript` の出力は、アプリの保存した値と `index.html` に埋めたスクリプトに効く。変えるのは破壊的な変更（README の「版」）。
- `theme` のテーマの ID と `use-theme` が読む `--background`（無ければ `--bg`）は `ui` のトークンと二重に持っている。`ui` の側が変わったら合わせる（DESIGN.md 1 章）。
- 依存は増やさない。実行時に読むのは `preact` だけ。`devDependencies` の `ui` は互換のテスト（`test/compat.test.ts`）だけが読む。`ui` v1.0.0 で移す前のモジュールが消える前に、テストごと外す。
- 確かめるのは `pnpm test`・`pnpm typecheck`・`pnpm build && test -z "$(git status --porcelain dist)"`（`dist/` はコミットする）。
