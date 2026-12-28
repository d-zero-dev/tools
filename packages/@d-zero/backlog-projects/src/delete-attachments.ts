import type {
	AttachmentTarget,
	DeletionPlan,
	PlanAttachmentDeletionParams,
} from './plan-attachment-deletion.js';
import type { Backlog } from 'backlog-js';

import { createWriteStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

import { deal } from '@d-zero/dealer';
import { delay } from '@d-zero/shared/delay';
import { kbSize } from '@d-zero/shared/filesize';
import { retryCall } from '@d-zero/shared/retry';
import c from 'ansi-colors';
import dayjs from 'dayjs';

import { API_DELAY_MS, RETRY_OPTIONS } from './api-pacing.js';
import { describeError } from './describe-error.js';
import { planAttachmentDeletion } from './plan-attachment-deletion.js';

export interface DeleteAttachmentsParams extends PlanAttachmentDeletionParams {
	readonly outDir: string;
	/**
	 * 対象を集め終えたあと、削除を始める前に 1 度だけ呼ばれる。`false`を返すと何も削除しない。
	 * 省略すると確認なしで削除する。対象が無いときは呼ばれない。
	 */
	readonly confirm?: (plan: DeletionPlan) => boolean | Promise<boolean>;
}

export interface DeleteAttachmentsResult {
	/** `confirm`が`false`を返したため、何も削除しなかった */
	readonly canceled: boolean;
	readonly deletedCount: number;
	readonly failures: readonly {
		readonly issueKey: string;
		readonly fileName: string;
		readonly reason: string;
	}[];
}

/**
 * 基準日以前に最終更新された課題の添付ファイルを、`outDir`に保存してから Backlog から削除する。
 *
 * 対象をすべて集め終えてから削除を始める。検索と並行して削除すると、検索結果が縮んで
 * ページの境目がずれ、一部の課題が対象から漏れるため。
 *
 * 1 件の失敗では止まらず、失敗したファイルを`failures`に入れて残りを続ける。
 * 保存に失敗したファイルと、保存したサイズが Backlog のサイズと違うファイルは削除しない。
 * @param backlog
 * @param params
 * @example
 * ```ts
 * const { deletedCount, failures } = await deleteAttachments(createBacklogClient(), {
 *   updatedUntil: '2024-01-01',
 *   outDir: './backup',
 *   confirm: (plan) => plan.targets.length < 100,
 * });
 * ```
 */
export async function deleteAttachments(
	backlog: Backlog,
	params: DeleteAttachmentsParams,
): Promise<DeleteAttachmentsResult> {
	const { outDir, verbose, confirm } = params;
	const plan = await planAttachmentDeletion(backlog, params);
	const total = plan.targets.length;

	if (total === 0) {
		return { canceled: false, deletedCount: 0, failures: [] };
	}

	if (confirm && !(await confirm(plan))) {
		return { canceled: true, deletedCount: 0, failures: [] };
	}

	const failures: { issueKey: string; fileName: string; reason: string }[] = [];
	let deletedCount = 0;
	let deletedSize = 0;

	await deal<AttachmentTarget>(
		plan.targets,
		(target, update, _index, setLineHeader) => async () => {
			const { issueKey, attachment } = target;
			setLineHeader(`${c.bgWhite(c.black(` ${issueKey} `))} `);

			try {
				await saveAndDelete(backlog, target, outDir, update);
				deletedCount++;
				deletedSize += attachment.size;
				update(`${c.green('✓')} ${attachment.name} (${kbSize(attachment.size)})`);
			} catch (error) {
				// deal() はタスクの例外を捕まえず、投げるとプロセスごと落ちて残りが処理されない。
				const reason = describeError(error);
				failures.push({ issueKey, fileName: attachment.name, reason });
				update(`${c.red('✗')} ${attachment.name}: ${reason}`);
			}
		},
		{
			limit: 6,
			verbose,
			interval: API_DELAY_MS,
			header: (progress, done) => {
				const failed = failures.length > 0 ? ` | 失敗: ${failures.length}` : '';
				const counts = `${done}/${total} (${Math.round(progress * 100)}%) | ${kbSize(deletedSize)}${failed}`;
				return done === total
					? c.bold.green(`✓ 完了 | ${counts}`)
					: `${c.bold.cyan('処理中')} %earth% ${counts}`;
			},
		},
	);

	return { canceled: false, deletedCount, failures };
}

/**
 * 添付ファイルを 1 件保存し、保存できたときだけ Backlog から削除する。
 * @param backlog
 * @param target
 * @param outDir
 * @param update
 */
async function saveAndDelete(
	backlog: Backlog,
	target: AttachmentTarget,
	outDir: string,
	update: (log: string) => void,
) {
	const { issueKey, projectKey, attachment } = target;
	const issueDir = path.join(outDir, projectKey, issueKey);
	const filePath = path.join(
		issueDir,
		`${dayjs(attachment.created).format('YYYYMMDD')}_${attachment.id}_${attachment.name}`,
	);

	update(`${attachment.name}: ダウンロード中%dots%`);
	await mkdir(issueDir, { recursive: true });
	const fileData = await retryCall(
		() => backlog.getIssueAttachment(issueKey, attachment.id),
		RETRY_OPTIONS,
	);
	await pipeline(fileData.body, createWriteStream(filePath));

	const { size: savedSize } = await stat(filePath);
	if (savedSize !== attachment.size) {
		throw new Error(
			`保存したサイズが一致しないため、削除しませんでした（Backlog: ${attachment.size} バイト、保存: ${savedSize} バイト）`,
		);
	}

	update(`${attachment.name} (${kbSize(attachment.size)}): 削除中%dots%`);
	await delay(API_DELAY_MS);
	const deleteResult = await retryCall(
		() => backlog.deleteIssueAttachment(issueKey, String(attachment.id)),
		RETRY_OPTIONS,
	);
	await writeFile(`${filePath}.json`, JSON.stringify(deleteResult, null, 2));
}
