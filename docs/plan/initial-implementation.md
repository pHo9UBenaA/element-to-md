# site-to-md 実装計画

## Context

ページ上の任意のDOM要素を選択し、そのHTMLをMarkdownに変換してクリップボードにコピーするChrome拡張機能を作成する。Chrome DevToolsの「select an element」と同様の要素ピッカーUIを提供する。

既存プロジェクト `multi-tab-content-copy-alpha` はページ全体のMarkdown化を手動変換関数(137行)で実装しており、品質・保守性に課題がある。本プロジェクトではTurndownライブラリの採用と適切なモジュール設計で改善する。

---

## 1. パッケージ選定

**採用: Turndown + turndown-plugin-gfm**

| パッケージ | Stars | npm週間DL | 判定 | 理由 |
|-----------|-------|----------|------|------|
| turndown | 11.2k | 5.3M | **採用** | 圧倒的実績、ブラウザネイティブ対応、GFMプラグイン、カスタムルール |
| @mozilla/readability | 10.5k | 388k | 不採用 | コンテンツ「抽出」であり「変換」ではない。要素選択UIと併用する意味がない |
| node-html-markdown | 264 | 298k | 不採用 | 速度優位を謳うが単一要素変換では無関係。エコシステムが小さい |
| rehype-remark | - | - | 不採用 | unified生態系のセットアップが重すぎる |
| html-to-md | 658 | 75k | 不採用 | 軽量だが機能不足(GFM非対応) |

詳細は `docs/package-selection.md` に記載する。

---

## 2. アーキテクチャ

window-mergerと同じ **Ports & Adapters** を採用。最大の違いはcontent scriptが主役である点。

### データフロー

```
拡張アイコンクリック
  → background: chrome.scripting.executeScript で content.js を inject
  → content: pickAndCopy(deps) 開始
    → elementPickerPort.pickElement()
      → overlay表示、cursor: crosshair
      → hover: overlay追従 / click: outerHTML取得
    → convertHtmlToMarkdown(outerHTML) [Turndown, 同期]
    → clipboardPort.writeText(markdown)
    → トースト通知 (成功/失敗)
```

### 設計判断

| 判断 | 採用 | 不採用 | Why |
|------|------|--------|-----|
| 変換の実行場所 | content script | background | DOMアクセスが必要、Turndownはブラウザで動作、メッセージング不要 |
| content script注入 | 動的 (`chrome.scripting.executeScript`) | 静的 (`manifest content_scripts`) | アイコンクリック時のみ注入。`activeTab`で十分、`<all_urls>`不要 |
| クリップボード | `navigator.clipboard.writeText` | offscreen document | content script内でユーザージェスチャー起点なら動作。offscreenは複雑 |
| element picker | Port化 | 直接実装 | application層を純粋にテスト可能にするため |

詳細は `docs/architecture.md` に記載する。

---

## 3. ディレクトリ構成

```
site-to-md/
├── src/
│   ├── background.ts                       # service worker (inject指示のみ)
│   ├── content.ts                          # content script エントリ
│   ├── domain/
│   │   ├── html-to-markdown.ts             # Turndown wrapper (pure function)
│   │   └── html-to-markdown.types.ts       # ConversionError型
│   ├── ports/
│   │   ├── clipboard.ts                    # ClipboardPort型
│   │   └── element-picker.ts               # ElementPickerPort型
│   ├── adapters/
│   │   └── browser/
│   │       ├── clipboard.ts                # navigator.clipboard実装
│   │       └── element-picker.ts           # DOM overlay + event listeners
│   ├── application/
│   │   └── pick-and-copy.ts                # ユースケース: pick → convert → copy
│   ├── shared/
│   │   └── result.ts                       # Result<T, E> (window-mergerから流用)
│   └── assets/
│       └── manifest.json
├── test/
│   ├── setup/
│   │   └── dom.ts                          # jsdom環境セットアップ (Turndown用)
│   ├── mocks/
│   │   └── ports.ts                        # mock clipboard, element-picker
│   ├── factories/
│   │   └── domain.ts                       # テスト用HTML/Markdownペア
│   └── unit/
│       ├── domain/
│       │   └── html-to-markdown.test.ts
│       └── application/
│           └── pick-and-copy.test.ts
├── docs/
│   ├── canon-tdd.md                        # (既存)
│   ├── package-selection.md                # パッケージ選定理由
│   └── architecture.md                     # アーキテクチャ判断
├── build.ts                                # esbuild (エントリ: background.ts, content.ts)
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── vitest.config.ts
├── biome.json
├── .githooks/
│   ├── commit-msg                          # commitlint (conventional)
│   └── pre-commit                          # secretlint + biome + typecheck + vitest
├── .gitignore
└── .npmrc
```

---

## 4. manifest.json

```json
{
  "manifest_version": 3,
  "name": "Site to Markdown",
  "version": "0.1.0",
  "description": "Select any element on a page and copy it as Markdown",
  "background": { "service_worker": "background.js" },
  "permissions": ["activeTab", "scripting"],
  "action": { "default_icon": { "16": "icon-16.png", "32": "icon-32.png" } },
  "commands": {
    "_execute_action": {
      "suggested_key": { "default": "Alt+Shift+S", "mac": "Alt+Shift+S" },
      "description": "Select element and copy as Markdown"
    }
  }
}
```

パーミッション最小: `activeTab` + `scripting` のみ。`<all_urls>`, `clipboardWrite` 不要。

---

## 5. 実装順序 (Canon TDD)

### Phase 1: 足場構築

プロジェクト初期化 (非TDDステップ):
- package.json, pnpm-workspace.yaml (window-mergerのcatalogを流用)
- tsconfig.json, biome.json, vitest.config.ts (window-mergerベース)
- build.ts (エントリポイント: `['background.ts', 'content.ts']`)
- .githooks/ (commit-msg, pre-commit — window-mergerから流用)
- .gitignore, .npmrc
- `shared/result.ts` (window-mergerから流用)
- `pnpm install` で依存関係インストール
- `docs/package-selection.md`, `docs/architecture.md` 作成

### Phase 2: domain — html-to-markdown (TDD)

**テストリスト**:
1. `<p>Hello</p>` → `Hello`
2. `<h1>`〜`<h6>` → `#`〜`######`
3. `<strong>` → `**bold**`, `<em>` → `*italic*`
4. `<a href="url">text</a>` → `[text](url)`
5. `<img src="url" alt="alt">` → `![alt](url)`
6. `<ul><li>` → `- item`
7. `<ol><li>` → `1. item`
8. `<code>inline</code>` → `` `inline` ``
9. `<pre><code>block</code></pre>` → fenced code block
10. `<blockquote>` → `> quote`
11. `<table>` (GFM) → Markdown table
12. `<del>` (GFM) → `~~text~~`
13. 空HTML → 空文字列
14. 複合要素の混在

各テストに対し Red → Green → Refactor を厳密に回す。

### Phase 3: application — pick-and-copy (TDD)

Port型定義を先に作成し、テストではmockを使用。

**テストリスト**:
1. 正常系: pick → convert → copy → success
2. キャンセル (Escape): pick cancelled → failure
3. 変換失敗: convert error → failure
4. クリップボード失敗: clipboard error → failure

### Phase 4: adapters (手動テスト中心)

- `adapters/browser/element-picker.ts` — overlay + mouseover/click/Escape
- `adapters/browser/clipboard.ts` — navigator.clipboard.writeText
- `content.ts` — adapter生成 + pickAndCopy呼び出し + トースト通知
- `background.ts` — chrome.action.onClicked → scripting.executeScript

### Phase 5: 結合・検証

- `pnpm run build` → dist/
- Chromeにサイドロード
- E2Eテスト (後述)

---

## 6. テスト設定

vitest.config.ts は window-merger ベース。Turndownがテスト環境で動作するよう `jsdom` を追加:

```typescript
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: getSetupFiles('./test/setup'),
    include: ['./test/**/*.{spec,test}.{ts,tsx}'],
    mockReset: true,
    clearMocks: true,
    reporters: ['minimal'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/background.ts', 'src/content.ts', 'src/adapters/**'],
      reporter: ['text-summary', 'lcov'],
      thresholds: { branches: 90 },
    },
  },
});
```

カバレッジから除外: background.ts, content.ts, adapters/ (Chrome API/DOM依存で純粋なunitテスト困難)。

---

## 7. 再利用するファイル (window-mergerから)

| ファイル | 変更点 |
|---------|--------|
| `shared/result.ts` | そのまま流用 |
| `build.ts` | ENTRYPOINTS を `['background.ts', 'content.ts']` に変更 |
| `biome.json` | そのまま流用 |
| `tsconfig.json` | そのまま流用 |
| `.githooks/*` | そのまま流用 |
| `.gitignore` | そのまま流用 |
| `.npmrc` | そのまま流用 |
| `pnpm-workspace.yaml` | catalog に turndown, @types/turndown 等を追加 |

---

## 8. 作成するドキュメント

### docs/package-selection.md
- 候補パッケージの比較表 (stars, DL, サイズ, ブラウザ対応)
- Turndown採用理由
- @mozilla/readability不採用理由 (抽出≠変換、要素選択と併用不要)
- multi-tab-content-copy-alphaの手動変換の問題点

### docs/architecture.md
- Ports & Adapters採用理由
- content script完結型の理由 (vs background中心)
- 動的inject の理由 (vs 静的content_scripts)
- クリップボードアクセス方式の理由 (vs offscreen document)
- element pickerのPort化の理由

---

## 9. 検証方法

1. `pnpm test` — domain, application のユニットテスト全通過
2. `pnpm run typecheck` — 型エラーなし
3. `pnpm run ci` — biome lint/format通過
4. `pnpm run build` — dist/ にbundle生成
5. Chromeサイドロード → 以下をE2Eテスト:
   - 拡張アイコンクリック → ピッカーモード起動 (cursor: crosshair)
   - 要素ホバー → ハイライト表示
   - 要素クリック → Markdownがクリップボードにコピーされる
   - コピー内容にheading, list, link, table等が正しく変換されている
   - Escapeキー → ピッカーキャンセル
   - 既にピッカー起動中に再クリック → 二重起動しない
