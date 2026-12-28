# `@d-zero/backlog-projects`

Backlog プロジェクトのタスク一括登録と、古い課題の添付ファイル削除を行う CLI。

## Installation

```sh
yarn add @d-zero/backlog-projects
```

## Usage

```sh
npx @d-zero/backlog-projects --assign            # タスク一括登録（プロンプト形式）
npx @d-zero/backlog-projects --delete            # 添付ファイル削除（ダウンロード後に削除）
npx @d-zero/backlog-projects --delete --dry-run  # 削除対象の集計だけを表示
```

| オプション        | 内容                                             |
| ----------------- | ------------------------------------------------ |
| `--assign`, `-a`  | タスクを一括登録する                             |
| `--delete`, `-d`  | 添付ファイルを保存してから削除する               |
| `--dry-run`       | `--delete`と併用する。集計を表示し、削除はしない |
| `--verbose`, `-V` | 進捗を上書きせず、1行ずつ出力する                |
| `--version`, `-v` | バージョンを表示する                             |

### 認証情報

Backlog の API キーは、環境変数`BACKLOG_APIKEY`、dzenv の credstore の順に探す。dzenv を使う場合は、次の名前で登録する。

```sh
dzenv cred set backlog-org-d-zero-api-key
```

そのほかの設定は`.env`に書く。dzenv を使わない環境では、`BACKLOG_APIKEY`も`.env`に書ける。

```
BACKLOG_HOST=xxxxx.backlog.jp
NOTION_TOKEN=secret_xxxxxxxxxxxxxx
```

### 添付ファイル削除

最終更新が基準日以前（その日を含む）の課題にある添付ファイルを、すべてのプロジェクト（アーカイブ済みを含む）から集める。プロジェクトごとの件数とサイズを表示し、承認すると、保存してから削除する。

- API キーのユーザーが参加していないプロジェクトは、Backlog API の仕様で検索できない。スペースの管理者のキーを使うと、対象外になったプロジェクトを集計に表示する
- 失敗したファイルがあっても残りを続け、最後に一覧を表示して終了コード`1`で終わる。保存に失敗したファイルと、サイズが一致しないファイルは削除しない

保存先は`<outDir>/<プロジェクトキー>/<課題キー>/`階層。各ファイルには削除結果のメタデータ（`.json`）が同梱される。
