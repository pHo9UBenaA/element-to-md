# アーキテクチャ判断

## 設計パターン: Ports & Adapters

window-mergerと同じHexagonal Architectureを採用。

### Why

- domain層をChrome API・DOM APIから分離し、純粋関数としてテスト可能にする
- Port（interface）でadapter層を差し替え可能にし、テストではmockを注入する
- application層がPort経由で副作用を呼び出すため、ユースケース全体をunit testできる

## content script完結型

変換・クリップボード操作をすべてcontent script内で実行する。backgroundはinject指示のみ。

### Why

- element pickerはDOM操作が必須 → content script必須
- TurndownはブラウザJSとして動作 → content script内で変換可能
- `navigator.clipboard.writeText`はcontent script内でユーザージェスチャー起点なら動作
- background ↔ content間のメッセージングが不要になり複雑性が減る

### 不採用: background中心 + offscreen document

multi-tab-content-copy-alphaのアプローチ。クリップボード操作にoffscreen documentを使う。
本拡張ではユーザーが要素をクリック（＝ジェスチャー）した直後にクリップボード書き込みするため、offscreenは不要。

## 動的inject (`chrome.scripting.executeScript`)

manifest.jsonの`content_scripts`で静的にinjectせず、アイコンクリック時に動的にinjectする。

### Why

- 静的injectは全ページで常時ロードされパフォーマンスコストがかかる
- `activeTab`パーミッションで動的injectが可能 — `<all_urls>` host_permissionsが不要
- Chrome Web Store審査で`<all_urls>`は厳しく見られる傾向がある
- ユーザーが明示的にアイコンをクリックした時だけ動作するのが適切

## content scriptの重複起動防止

同一ページの選択・コピー処理は同時に1つだけ実行する。content scriptのisolated world内の`window.__elementToMdRunning`で実行状態を共有し、`finally`で解除する。

### Why

- アイコンを連打するとcontent scriptが再注入され、選択イベントが重複登録される
- モジュール内の変数では再注入をまたいで実行状態を共有できない
- backgroundではなくページ側に状態を置くことで、タブごとに独立して動作し、ページ遷移時にも自然にリセットされる
- 選択完了・キャンセル・失敗後は再起動を許可し、実行中のクリックは予約せず無視する
- `finally`により予期しない例外でもフラグを解除し、再試行を妨げない

## element pickerのPort化

element pickerはDOMに強く依存するが、Port (interface) として切り出す。

### Why

- application層 (`pick-and-copy.ts`) を純粋にテスト可能にする
- キャンセル・エラーのハンドリングが型 (`Result<string, PickerError>`) で保証される
- 将来の実装差し替え（Shadow DOM対応等）が容易

## パーミッション最小化

`activeTab` + `scripting` の2つのみ。

### Why

- `activeTab`: ユーザーがアイコンをクリックした時だけアクティブタブにアクセス
- `scripting`: `chrome.scripting.executeScript`に必要
- `clipboardWrite`不要: `navigator.clipboard.writeText`はPermissions APIベース
- `host_permissions`なし: `activeTab`で十分
