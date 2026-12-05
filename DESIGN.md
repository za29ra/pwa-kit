# DESIGN.md

個人用の PWA 群（Preact + Vite）で共有する、見た目を持たない PWA の処理の決まり。見た目（トークン・部品）は `ui` に置く。`ui` は PWA を知らない。今の `pwa-kit` は実行時に `ui` を読まない（`ui` の部品を使うものを足すときは、依存の向きを `pwa-kit` → `ui` の一方向にする）。

ここにあるモジュールは `ui` v0.6.0 から移した（`ui` にも非推奨として v1.0.0 まで残る）。localStorage のキーと、`index.html` に埋めるスクリプトは `ui` と同じにしてあり、アプリは入り口（`ui/<名前>` → `pwa-kit/<名前>`）を替えるだけで乗り換えられる。

---

## 1. モジュール

見た目のない共通の処理をここに置く。アプリはコピーせず、ここから読む。

| モジュール | export | 中身 |
|---|---|---|
| `theme` | `pwa-kit/theme`: 型・`MODES`・`LIGHT_THEMES`・`DARK_THEMES`・`DEFAULT_THEME_PREFS`・`DARK_QUERY`・`themeKey(app)`・`resolveTheme`・`loadThemePrefs(app, storage)`・`saveThemePrefs(app, storage, prefs)`・`themeBootScript(app)`。`pwa-kit/use-theme`: `useTheme(app, storage)`・`ThemeState`・`themeColor(style)` | 表示とテーマの選択・保存・`data-theme` の付け替え・`<meta name="theme-color">`。描画の前に `data-theme` を付ける `index.html` の小さなスクリプトも、同じ規則で `pwa-kit` が出す。`themeBootScript(app)` をアプリのビルドで `<head>` に差し込む |
| `update-check` / `version` | `pwa-kit/version`: `VERSION_PATH`・`buildIdOf`・`hasNewVersion`。`pwa-kit/update-check`: `Notify`・`useUpdateCheck(buildId, notify)` | 新しい版の配信を見つけて、トーストで再読み込みを勧める（3 章）。`Notify` は `ui/toast-state` の `Notify` と同じ形の型で、`ui` の部品に依存しないようにここで定義している |
| `register-sw` / `sw-message` | `pwa-kit/register-sw`: `registerServiceWorker(url?)`・`listenNavigate(isAppPath, handler)`。`pwa-kit/sw-message`: `navigatePath(data, isAppPath)` | Service Worker の登録と、画面との知らせ |
| `sw` | `pwa-kit/sw`: `ClientLike`・`ClientsLike`・`openOrFocus(clients, path)`・`notificationPath(data, isAppPath)` | Service Worker の共通の部分（通知のタップで開く `openOrFocus`・`notificationPath`）。Push を受けたら必ず通知を出すのはアプリの push の処理で守る |
| `push` | `pwa-kit/push`: `PushStatus`・`PushEnv`・`pushStatus`・`SubscriptionLike`・`PushSubscribeRequest`・`subscribeRequest`・`sameKey`・`b64urlEncode`・`b64urlDecode`。`pwa-kit/use-push`: `PushApi`・`PushControl`・`usePush(api, notify)` | Web Push の購読・鍵の入れ替え。VAPID の公開鍵は引数で受け取る |
| `badge` | `pwa-kit/badge`: `BadgeApi`・`setBadge(nav, count)` | ホーム画面のアイコンのバッジを付ける・消す（数えるものはアプリ別） |
| `auth` | `pwa-kit/auth`: `RELOAD_INTERVAL_MS`・`ResponseHead`・`authExpired(res)`・`reloadOnce(app, storage, now, reload)` | ログイン切れの検出（`authExpired`）と、間を空けた読み込み直し（`reloadOnce`）。本文の無い応答（204・205・304）はログイン切れにしない（`ui/auth` は、これもログイン切れと判定していた） |
| `pull` | `pwa-kit/pull`: 判定の関数と定数（`PULL_TRIGGER`・`pullDistance`・`pullReady`・`pullAxis`・`isScrollContainer`・`refreshDone` など） | 下へ引く操作の判定。部品の PullRefresh は、まだ `ui`（`ui/pull-refresh`）にある |
| `dialog-layout` | `pwa-kit/dialog-layout`: `SHEET_MAX_PX`・`usesDialog`・`isDialogLayout`・`watchDialogLayout` | 2 章の判定 |
| `settings-text` | `pwa-kit/settings-text`: `PushIconName`・`PushTextOptions`・`PUSH_STATES`・`pushStateText(status, { appName, onDetail })` | 通知の状態の見出し・説明・アイコンの名前（3 章。`ui` の `NotifySettings` が使う） |
| `storage` | `pwa-kit/storage`: `StorageLike`・`appKey(app, key)` | 端末に覚えるキーの決まり（下）と `StorageLike`。読み書きは各モジュール（`theme`・`auth`）が行う |
| `pwa` | `pwa-kit/pwa`: `isStandalone()`・`isIos()` | ホーム画面から開いているか・iOS か |

端末ごとの設定は `localStorage` に `<アプリ名>.<キー>` で持つ。アプリ名は英小文字・数字・`-` だけにする（ほかのアプリのキーと混ざらず、`themeBootScript` がインラインのスクリプトに埋めても `</script>` で抜けられないように）。storage は関数（`() => StorageLike`）で受ける（`localStorage` を読むだけで例外になるブラウザがあるため）。

アプリが渡すもの（アプリごとに違うので `pwa-kit` は持たない）:

- アプリ名（`theme`・`use-theme`・`auth`・`storage` のキー）
- パスの検査 `isAppPath`（`listenNavigate`・`navigatePath`・`notificationPath`。アプリの画面のパスだけを通す）
- ビルドの ID（`useUpdateCheck`）
- API の呼び出し（`usePush` の `PushApi`）

### `ui` と二重に持っているもの

- `theme` のテーマの ID の一覧は、`ui` の `tokens.css` のテーマと同じものを持つ。
- `use-theme` は `<meta name="theme-color">` に、`ui` のトークン `--background` の値を読んで入れる。無ければ（`ui` v0.7.0 以前を使うアプリ）`--bg` を読む。

`ui` のトークンやテーマの名前を変えるときは、ここも合わせて直す。

---

## 2. シートとダイアログの境目

**画面の短い辺と窓の幅がどちらも 600px 以上なら、シートをダイアログにする**（iPad・PC）。判定は `pwa-kit` の `dialog-layout` の 1 つだけで行い、`<html>` の class（`dialogs`）で CSS に伝える。アプリは自分で決めない。アプリのレイアウトの境目（サイドナビを出す幅など）とは別。

---

## 3. PWA の状態と通知の文言

| 状態 | 出し方 |
|---|---|
| **新しい版がある** | sticky のトースト「新しいバージョンがあります」と「再読み込み」。勝手に読み込み直さない（読んでいる位置が消えるため）。前面に戻るたびに確かめる |
| **ログインが切れた** | ページを読み込み直してログインに回す（続けて切れたときに繰り返さないよう、間を空ける） |
| **オフライン・つながらない** | 常に出す表示は作らない。書き込みが失敗したら `ui` の DESIGN.md の「書き込みと失敗」のとおり。手元に溜めて後で送るもの（送り待ち）は、溜まっているものをその場に `--fg-muted` で出す |
| **同期中** | 出さない（`ui` の DESIGN.md の「書き込みと失敗」） |
| **ほかの端末と食い違った** | Banner。手元の内容を残したまま、「最新を読み込む」と「手元の内容で上書き」を置く。画面の上か、食い違った中身の上に出す（置き場所はアプリ）。使うかはアプリ別 |
| **ホーム画面への追加** | 案内のバナーは出さない（iOS には追加を促す API がない）。ホーム画面のアプリでしか使えない通知の設定の中だけで、見出し「ホーム画面への追加が必要です」、本文「iPhone では、Safari の共有メニューから「ホーム画面に追加」して、そのアイコンから開くと通知を使えます。」を出す |
| **通知** | 設定の「通知」で、この端末の購読の状態（非対応・許可されていない・受け取っていない・受け取っている・ホーム画面への追加が必要）と操作を出す |
| **バッジ** | ホーム画面のアイコンに件数を出す。数えるものはアプリ別 |

Service Worker は、共通の部分を `pwa-kit` の `sw` から読み、キャッシュする範囲はアプリで決める。
