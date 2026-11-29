# runbakunn.github.io

ゲームごとのプレイ時間を記録する、runbakunn の趣味ページです。

## Steam のプレイ時間を自動更新する

Steam ID `76561199098413432` の累計プレイ時間を、毎日 6:23（日本時間）に取得します。一度でもプレイ時間が記録されたゲームを表示します。GitHub Actions の実行開始は前後することがあります。

1. [Steam のプライバシー設定](https://steamcommunity.com/profiles/76561199098413432/edit/settings)で、プロフィールと「ゲームの詳細」を公開にして、総プレイ時間を非公開にする設定を外します。
2. [Steam Web API キー](https://steamcommunity.com/dev/apikey)を用意し、[リポジトリの Actions シークレット](https://github.com/runbakunn/runbakunn.github.io/settings/secrets/actions)に `STEAM_WEB_API_KEY` という名前で登録します。キーはシークレット欄に入力します。
3. [Steam プレイ時間を同期](https://github.com/runbakunn/runbakunn.github.io/actions/workflows/steam-pages.yml)で `Run workflow` を選び、`main` で初回同期を実行します。GitHub Pages の公開元は `GitHub Actions` です。

同期に失敗した場合、公開中のページは最後に成功した時点の記録を表示し続けます。公開リポジトリに 60 日間アクティビティがない場合、GitHub により定期実行が停止することがあります。[ワークフローの有効化手順](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

## 初回同期前のサンプル

1. `games.js` を開き、`games` の中にあるサンプルを実際の記録に置き換えます。
2. `isSample` を `false` に変更します。

| 項目 | 入力内容 |
| --- | --- |
| `title` | ゲーム名 |
| `platform` | 機種やストア名。不要なら省略できます。 |
| `status` | `playing` はプレイ中、`completed` はクリア済み。 |
| `minutes` | 累計プレイ時間を分で入力。例として 2 時間 30 分は `150`。 |
| `lastPlayed` | 最後に遊んだ日を `YYYY-MM-DD` 形式で入力。不要なら省略できます。 |
| `color` | `violet`、`pink`、`mint`、`blue`、`gold` のいずれか。省略時は `violet`。 |

データを更新すると、ページの合計とプレイ時間の内訳も再計算されます。手元でサンプルを確認する場合は、`index.html` をブラウザーで開きます。
