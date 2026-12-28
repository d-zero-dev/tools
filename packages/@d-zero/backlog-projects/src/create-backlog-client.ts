import { Backlog } from 'backlog-js';

import { resolveBacklogApiKey } from './resolve-backlog-api-key.js';

let singleton: Backlog | null = null;

/**
 * Backlog のクライアントを作る。2 回目以降は同じインスタンスを返す。
 *
 * 接続先は環境変数`BACKLOG_HOST`から読む。API キーは環境変数`BACKLOG_APIKEY`を優先し、
 * 無ければ dzenv の credstore（`backlog-org-d-zero-api-key`）から読む。
 * @throws {Error} 接続先か API キーが見つからない場合
 * @example
 * ```ts
 * const backlog = createBacklogClient();
 * const projects = await backlog.getProjects();
 * ```
 */
export function createBacklogClient(): Backlog {
	if (singleton) {
		return singleton;
	}

	if (!process.env.BACKLOG_HOST) {
		throw new Error('BACKLOG_HOST is not defined. Please set it in .env file');
	}

	singleton = new Backlog({
		host: process.env.BACKLOG_HOST,
		apiKey: resolveBacklogApiKey(),
	});

	return singleton;
}
