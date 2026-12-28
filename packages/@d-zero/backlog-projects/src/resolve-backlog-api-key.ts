import { execFileSync } from 'node:child_process';

/**
 * dzenv の credstore で Backlog の API キーが登録されている名前。
 */
const DZENV_CRED_TARGET = 'backlog-org-d-zero-api-key';

const DZENV_TIMEOUT_MS = 10_000;

/**
 * Backlog の API キーを、環境変数`BACKLOG_APIKEY`、dzenv の credstore の順に探す。
 */
export function resolveBacklogApiKey(): string {
	if (process.env.BACKLOG_APIKEY) {
		return process.env.BACKLOG_APIKEY;
	}

	let apiKey = '';
	try {
		apiKey = execFileSync('dzenv', ['cred', 'read', DZENV_CRED_TARGET], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
			timeout: DZENV_TIMEOUT_MS,
		}).trim();
	} catch {
		// 元のエラーを cause に付けない。子プロセスの標準出力（キー）を持っていることがあるため。
	}

	if (!apiKey) {
		throw new Error(
			`Backlog の API キーがありません。\`dzenv cred set ${DZENV_CRED_TARGET}\` で登録するか、環境変数 BACKLOG_APIKEY を設定してください`,
		);
	}

	return apiKey;
}
