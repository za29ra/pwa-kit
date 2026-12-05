/**
 * 知らせ方（トーストなど）。`ui` の `Notify`（`ui/toast-state`）と同じ形で、`ui` の部品に依存しないようにここで定義する。
 * sticky が true なら時間で消さない
 */
export type Notify = (text: string, action?: {
    label: string;
    run(): void;
}, sticky?: boolean) => void;
/** buildId は画面に埋め込んだビルドの ID（version.json の buildId と比べる） */
export declare function useUpdateCheck(buildId: string, notify: Notify): void;
