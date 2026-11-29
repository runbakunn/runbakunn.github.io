# runbakunn.github.io

ゲームごとのプレイ時間を記録する、runbakunn の趣味ページです。

## 記録を更新する

1. `games.js` を開き、`games` の中にあるサンプルを実際の記録に置き換えます。
2. `isSample` を `false` に変更します。
3. GitHub の `main` ブランチに変更を反映します。GitHub Pages の公開元は `main` の `/(root)` を使います。

| 項目 | 入力内容 |
| --- | --- |
| `title` | ゲーム名 |
| `platform` | 機種やストア名。不要なら省略できます。 |
| `status` | `playing` はプレイ中、`completed` はクリア済み。 |
| `minutes` | 累計プレイ時間を分で入力。例として 2 時間 30 分は `150`。 |
| `lastPlayed` | 最後に遊んだ日を `YYYY-MM-DD` 形式で入力。不要なら省略できます。 |
| `color` | `violet`、`pink`、`mint`、`blue`、`gold` のいずれか。省略時は `violet`。 |

データを更新すると、ページの合計とプレイ時間の内訳も再計算されます。プレイ時間は手動で記録します。手元で確認する場合は、`index.html` をブラウザーで開きます。
