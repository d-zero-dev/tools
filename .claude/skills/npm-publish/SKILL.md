---
name: npm-publish
description: リリース（Release PR の確認とマージ、公開の監視と検証、失敗時の復旧）
when_to_use: ユーザーが「リリースして」「publish して」「Release PR を見て」「/npm-publish」と指示した場合
disable-model-invocation: true
---

# 仕組み

- 利用者に影響する変更が3日たつと、`Release PR`ワークフローが Release PR を作る。手動起動なら待たずに作れる
- Release PR をマージすると`Publish`ワークフローが公開し、npm の版と dist-tag を確かめ、`main`を`dev`に反映する
- このリポジトリのレビュー方式は共同開発。必要な Approve は、公開ブランチ`main`への Release PR が2件。Approve と Full CI の後に自動でマージされる
- 系列：`dev`（現行、`main`から公開）の1本
- 公開パッケージは下の表の28個。**independent モード**なので、バージョンはパッケージごとに上がる。安定版のリリースでは、前回のリリースから変更のあったパッケージだけが新しい版で公開され、変更のなかったパッケージは前の版のままになる（正しい挙動で、公開の確認で新しい版が見つからなくても異常ではない）。公開後の確認は、Release PR の差分で版が変わったパッケージを対象にする
- **公開は取り消せない**。マージ・手動起動・再実行の前に、対象と内容を示してユーザーの確認を取る
- タグの作成、`npm publish`、`main`や`dev`への直接の push はしない。すべてワークフローが行う（`v-release`タグは使わない。タグの push は何も起動しない）

# 対象パッケージ

| ディレクトリ                                 | npm パッケージ名                    |
| -------------------------------------------- | ----------------------------------- |
| `packages/@d-zero/a11y-check`                | `@d-zero/a11y-check`                |
| `packages/@d-zero/a11y-check-axe-scenario`   | `@d-zero/a11y-check-axe-scenario`   |
| `packages/@d-zero/a11y-check-core`           | `@d-zero/a11y-check-core`           |
| `packages/@d-zero/a11y-check-scenarios`      | `@d-zero/a11y-check-scenarios`      |
| `packages/@d-zero/anatomist`                 | `@d-zero/anatomist`                 |
| `packages/@d-zero/archaeologist`             | `@d-zero/archaeologist`             |
| `packages/@d-zero/backlog-projects`          | `@d-zero/backlog-projects`          |
| `packages/@d-zero/beholder`                  | `@d-zero/beholder`                  |
| `packages/@d-zero/cli-core`                  | `@d-zero/cli-core`                  |
| `packages/@d-zero/dealer`                    | `@d-zero/dealer`                    |
| `packages/@d-zero/filematch`                 | `@d-zero/filematch`                 |
| `packages/@d-zero/fs`                        | `@d-zero/fs`                        |
| `packages/@d-zero/google-auth`               | `@d-zero/google-auth`               |
| `packages/@d-zero/google-sheets`             | `@d-zero/google-sheets`             |
| `packages/@d-zero/html-distiller`            | `@d-zero/html-distiller`            |
| `packages/@d-zero/notion`                    | `@d-zero/notion`                    |
| `packages/@d-zero/print`                     | `@d-zero/print`                     |
| `packages/@d-zero/proc-talk`                 | `@d-zero/proc-talk`                 |
| `packages/@d-zero/puppeteer-dealer`          | `@d-zero/puppeteer-dealer`          |
| `packages/@d-zero/puppeteer-general-actions` | `@d-zero/puppeteer-general-actions` |
| `packages/@d-zero/puppeteer-page-scan`       | `@d-zero/puppeteer-page-scan`       |
| `packages/@d-zero/puppeteer-screenshot`      | `@d-zero/puppeteer-screenshot`      |
| `packages/@d-zero/puppeteer-scroll`          | `@d-zero/puppeteer-scroll`          |
| `packages/@d-zero/readtext`                  | `@d-zero/readtext`                  |
| `packages/@d-zero/remote-inspector`          | `@d-zero/remote-inspector`          |
| `packages/@d-zero/replicator`                | `@d-zero/replicator`                |
| `packages/@d-zero/roar`                      | `@d-zero/roar`                      |
| `packages/@d-zero/shared`                    | `@d-zero/shared`                    |

# 1. 状況の確認

```bash
gh pr list --repo d-zero-dev/tools --label release --state open
gh run list --repo d-zero-dev/tools --workflow release-pr.yml --limit 3
gh issue list --repo d-zero-dev/tools --label release-blocker --state open
```

- Release PR がなければ、直近の`Release PR`実行のジョブサマリーで判断（`reason`）を確かめ、ユーザーに伝える
- `release-blocker` Issue があれば、新しい Release PR は作られない。Nightly の失敗を直して再実行するのが先

# 2. Release PR を作る（待たずに出す場合）

ユーザーに昇格の有無を確認してから、手動起動する：

```bash
gh workflow run release-pr.yml --repo d-zero-dev/tools -f line=dev -f promote=none
```

- 昇格（alpha→beta、beta→rc、rc→正式版）は`promote`に`beta`・`rc`・`stable`を指定する。ユーザーが明示したときだけ
- プレリリースのリリースは、RA が`--force-publish`で実行するので、全パッケージが新しい版で公開される

# 3. Release PR の確認

```bash
gh pr view <number> --repo d-zero-dev/tools
gh pr diff <number> --repo d-zero-dev/tools
gh pr checks <number> --repo d-zero-dev/tools
```

ユーザーに示すもの：パッケージごとのバージョン、変更履歴、利用者に影響する変更の一覧、`full-ci-ok`と`release-pr-verified`の結果。

- Release PR には push しない
- 利用者に届く変更（`feat`・`fix`、公開パッケージの`dependencies`の変更）が変われば、未承認の Release PR は自動で作り直される。CI の設定や lint の設定など、利用者に届かない変更だけでは作り直されない（判断は`up-to-date`）。作り直したいときは、その Release PR を閉じて、手動起動する
- 承認済み（1件でも Approve がある）Release PR は凍結されている。後続の変更は次の Release PR に入る
- **メジャーの昇格を確認する**：Release PR の差分で、`1.0.0`以降のパッケージの major が上がっていないかを見る。破壊的変更マーカー（`!`、`BREAKING CHANGE:`）を付けたコミットが、そのパッケージのメジャーを上げる（`0.x`ではマイナーに丸められる。段階ごとの効果と、付けてよい条件は`git`スキルの「破壊的変更と振る舞いの変更」）。承認していないメジャーがあれば、Approve せず、ユーザーに伝えて判断を仰ぐ
- **振る舞いの変更を集める**：前回のリリース以降の`Behavior change`の段落を、リリース内容の一部としてユーザーに示す

```bash
git log <last-tag>..origin/dev --grep='^Behavior change'
```

# 4. マージ

人間が2件 Approve すれば、Full CI の後に自動でマージされる。1人目の Approve で凍結される。エージェントは Approve もマージもしない。

# 5. 公開の監視と検証

```bash
gh run list --repo d-zero-dev/tools --workflow publish.yml --limit 1
gh run watch <run-id> --repo d-zero-dev/tools
```

完了後、版が変わった各パッケージの版と dist-tag を確かめる：

```bash
npm view <package> dist-tags
npm view <package>@<version> dist.attestations.provenance.predicateType
gh api repos/d-zero-dev/tools/tags --jq '.[0:10][].name'
```

- 現行系列では`latest`が動き、プレリリースでは`alpha`などのタグが動く
- 公開の証明（provenance）は`https://slsa.dev/provenance/v1`
- タグは Publish App が作る。Release PR のマージコミットに、版が変わったパッケージのタグが付いたことを、直近のタグの一覧で確かめる
- `dev`に反映されたことも確かめる（`gh api repos/d-zero-dev/tools/compare/dev...main --jq .ahead_by`が`0`）

# 6. 失敗したとき

| 段階 | 対処 |
| --- | --- |
| 検証（`was not generated by the Release App`等） | 公開されていない。Release PR を作り直す |
| 未公開のパッケージ（`was never published`） | ユーザーにプレースホルダー版の手動公開と Trusted Publisher の設定を依頼し、`Publish`を再実行する |
| 公開（3回の再試行後も失敗） | 原因（npm の障害、認証、E422 等）を調べてユーザーに示す。直ったら`gh run rerun <run-id> --failed`。公開済みのパッケージは飛ばされる |
| `dev`への反映（競合・`ci-ok`の失敗） | 原因を直して`Publish`を再実行する。`dev`へ手で push しない |

independent モードの部分公開（一部のパッケージだけが公開された）は、公開済みのパッケージを巻き戻せない。`Publish`を再実行すると、未公開のパッケージだけが公開される。

恒久的に公開できないバージョンは、ユーザーの明示の指示があれば欠番にできる。その場合も、次のバージョンは Release PR で出す。
