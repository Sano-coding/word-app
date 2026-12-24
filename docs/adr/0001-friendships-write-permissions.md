# ADR 0001: friendships の書き込みを RLS と列単位の GRANT で制限する

- 日付: 2026-12-24
- 状態: 採用

## 背景

フレンドのダッシュボード閲覧（`get_friend_dashboard`）は、`friendships` に `accepted` の行があることを根拠に許可している。しかし従来の権限では、API を直接呼ぶと相手の承認なしでその行を作れた。

- INSERT ポリシーが `status` を確認せず、申請者が最初から `accepted` の行を作れた
- UPDATE で変更できる列に制限がなく、申請された側が `requester_id` を別人に書き換えられた

## 決定

- 申請（INSERT）は、本人が申請者で、`pending` の行だけを許可する
- 承認（UPDATE）は、申請された本人による `pending` から `accepted` への変更だけを許可する
- `authenticated` が書き込める列を、INSERT は `requester_id` と `recipient_id`、UPDATE は `status` と `responded_at` に絞る

RLS は「どの行を触れるか」、GRANT は「どの列を触れるか」を決める。RLS の `with check` は変更前の値を参照できず、`requester_id` が変わったことを検出できないため、両方を使う。

## 検討した他の案

- **トリガーで変更前後を比べる**: 列の変更も検出できるが、権限で宣言できることに処理を足すことになる
- **申請と承認を `security definer` の関数に限定する**: 操作を細かく制御できるが、アプリの変更が必要で、関数ごとに本人確認も要る

## 結果

- 良い点: アプリのコードを変えずに済み、規則をデータベース側で強制できる
- 悪い点: 画面から書き込む列を `friendships` に足すときは、GRANT の追加も必要になる
- 残る点: A→B と B→A の申請は、これまでどおり別の行として両方作れる
