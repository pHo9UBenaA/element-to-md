# element-to-md

Chrome拡張機能。ページ上のDOM要素を選択し、Markdownに変換してクリップボードにコピーする。

## コマンド

```bash
pnpm test              # vitest run
pnpm run test:coverage # vitest run --coverage (branches 90%閾値)
pnpm run build         # esbuild → dist/
pnpm run typecheck     # tsgo
pnpm run typecheck:tsc # tsc --noEmit
pnpm run ci            # biome ci (lint + format検証)
pnpm run check         # biome check --write (自動修正)
```

## アーキテクチャ

Ports & Adapters (window-merger準拠)。詳細は `docs/architecture.md`。

- `src/domain/` — 純粋関数。Chrome API・DOM非依存。Turndown wrapper
- `src/ports/` — interface型定義 (ElementPickerPort, ClipboardPort)
- `src/adapters/browser/` — DOM/Clipboard実装
- `src/application/` — ユースケース (pick → convert → copy)
- `src/background.ts` — service worker。content scriptのinjectのみ
- `src/content.ts` — content scriptエントリ。adapter生成 + 実行

## TDD

t-wadaのcanon-tdd (`docs/canon-tdd.md`) に従う。

1. テストリスト作成
2. RED: テストを1つ書き、失敗を確認
3. GREEN: 最小実装でテストを通す。リファクタリングしない
4. REFACTOR: 挙動を変えずに内部構造を改善
5. 繰り返し

## コミット

Conventional Commits。commitlintで `.githooks/commit-msg` が検証する。

```
feat:     新機能
fix:      バグ修正
refactor: 挙動を変えない内部改善
test:     テスト追加 (既存コードへの後付けテスト。TDDのRED/GREENはfeat/fix)
docs:     ドキュメント
chore:    ビルド・ツール設定
```

## スタイル

- Biome: tab indent, single quote, trailing comma (es5), semicolons
- コメントは原則書かない。Whyが非自明な場合のみ1行
- import順はbiomeが自動整理

## 意思決定

あらゆる意思決定は Why を含め `docs/` に記録する。

- `docs/package-selection.md` — Turndown採用理由
- `docs/architecture.md` — 設計判断
- `docs/naming.md` — 命名判断
- `docs/canon-tdd.md` — TDD定義

## テスト構造

```
test/
  setup/    — グローバルセットアップ
  mocks/    — モック実装 (ports等)
  factories/ — テストデータファクトリ
  unit/     — src/ のディレクトリ構造をミラー
```

カバレッジ対象外: `background.ts`, `content.ts`, `adapters/` (Chrome API/DOM依存)
