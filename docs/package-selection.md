# パッケージ選定: HTML → Markdown 変換

## 採用: turndown + turndown-plugin-gfm

### Why

- npm週間DL 5.3M、GitHub 11.2k stars — JS生態系で圧倒的な採用実績
- ブラウザネイティブ対応 — content script内で直接使える
- turndown-plugin-gfmでテーブル・タスクリスト・取り消し線を標準サポート
- カスタムルールで変換挙動を細かく制御可能
- multi-tab-content-copy-alphaが手動実装した137行の変換関数と同等以上の品質を数行で実現

## 不採用パッケージと理由

### @mozilla/readability

コンテンツ「抽出」ライブラリであり、Markdown「変換」ライブラリではない。
Firefox Reader Viewと同じアルゴリズムで広告・ナビゲーションを除去し、記事本文のHTMLを返す。
本拡張機能ではユーザーがDOM要素を直接選択するため、自動抽出は不要。

### node-html-markdown

Turndownより3.5倍高速と謳うが、単一要素の変換では速度差は無関係。
GitHub 264 stars、npm 298k DL — エコシステムがTurndownより大幅に小さい。

### rehype-remark (unified生態系)

rehype-parse + rehype-remark + remark-stringify の3パッケージが必要。
Chrome拡張機能の単一要素変換にはセットアップが重すぎる。

### html-to-md

10kb gzipで軽量だが、GFM（テーブル等）非対応。
GitHub 658 stars、npm 75k DL — 採用実績が限定的。

## 比較表

| パッケージ | Stars | npm週間DL | ブラウザ対応 | GFM | 判定 |
|-----------|-------|----------|------------|-----|------|
| turndown | 11.2k | 5.3M | Yes | plugin | **採用** |
| @mozilla/readability | 10.5k | 388k | Yes | N/A | 不採用 (用途が異なる) |
| node-html-markdown | 264 | 298k | Yes | 部分的 | 不採用 |
| rehype-remark | - | - | Yes | plugin | 不採用 (重い) |
| html-to-md | 658 | 75k | Yes | No | 不採用 |
