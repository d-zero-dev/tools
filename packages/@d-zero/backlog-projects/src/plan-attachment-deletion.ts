import type { Backlog } from 'backlog-js';
import type { Issue } from 'backlog-js/dist/types/entity.js';

import { Lanes } from '@d-zero/dealer';
import { delay } from '@d-zero/shared/delay';
import { retryCall } from '@d-zero/shared/retry';
import c from 'ansi-colors';

import { API_DELAY_MS, RETRY_OPTIONS } from './api-pacing.js';

export interface PlanAttachmentDeletionParams {
	/**
	 * この日付以前（この日を含む）に最終更新された課題が対象。
	 * Backlog API の updatedUntil パラメータに渡される。
	 * 例: '2024-01-01' → 2024年1月1日以前に更新された課題
	 */
	readonly updatedUntil: string;
	readonly verbose?: boolean;
}

export interface AttachmentTarget {
	readonly issueKey: string;
	readonly projectKey: string;
	readonly attachment: Issue.Issue['attachments'][number];
}

export interface ProjectDeletionSummary {
	readonly projectKey: string;
	readonly issueCount: number;
	readonly fileCount: number;
	/** 添付ファイルの合計サイズ（バイト） */
	readonly size: number;
}

export interface DeletionPlan {
	readonly targets: readonly AttachmentTarget[];
	/** 対象の添付ファイルがあるプロジェクトだけの集計 */
	readonly projects: readonly ProjectDeletionSummary[];
	/**
	 * API キーのユーザーが参加していないため、課題を検索できないプロジェクト。
	 * スペースの管理者以外のキーでは、未参加のプロジェクトの存在を知る方法がなく、常に空になる。
	 */
	readonly unjoinedProjectKeys: readonly string[];
}

const BATCH_SIZE = 20;
const ISSUES_PER_REQUEST = 100;

/**
 * 参加している全プロジェクト（アーカイブ済みを含む）から、削除対象の添付ファイルを集める。
 * Backlog には何も書き込まない。
 * @param backlog
 * @param params
 * @example
 * ```ts
 * const plan = await planAttachmentDeletion(createBacklogClient(), {
 *   updatedUntil: '2024-01-01',
 * });
 * console.log(plan.targets.length);
 * ```
 */
export async function planAttachmentDeletion(
	backlog: Backlog,
	params: PlanAttachmentDeletionParams,
): Promise<DeletionPlan> {
	const { updatedUntil, verbose } = params;
	using lanes = new Lanes({ verbose });

	lanes.update(0, '%braille% プロジェクト一覧を取得中%dots%');

	const joinedProjects = await retryCall(
		() => backlog.getProjects({ all: false }),
		RETRY_OPTIONS,
	);
	await delay(API_DELAY_MS);
	const allProjects = await retryCall(
		() => backlog.getProjects({ all: true }),
		RETRY_OPTIONS,
	);

	const projectKeys = new Map(joinedProjects.map((p) => [p.id, p.projectKey]));
	const unjoinedProjectKeys = allProjects
		.filter((p) => !projectKeys.has(p.id))
		.map((p) => p.projectKey);

	const targets: AttachmentTarget[] = [];
	const summaries = new Map<
		string,
		{ projectKey: string; issueCount: number; fileCount: number; size: number }
	>();
	const totalBatches = Math.ceil(joinedProjects.length / BATCH_SIZE);

	for (let i = 0; i < joinedProjects.length; i += BATCH_SIZE) {
		const batch = joinedProjects.slice(i, i + BATCH_SIZE);
		const batchLabel = `${c.gray(batch.map((p) => p.projectKey).join(', '))}: バッチ ${i / BATCH_SIZE + 1}/${totalBatches}`;

		for (let offset = 0; ; offset += ISSUES_PER_REQUEST) {
			lanes.update(
				0,
				`%braille% ${batchLabel} 課題を検索中%dots% | ファイル: ${targets.length}`,
			);
			await delay(API_DELAY_MS);

			const issues = await retryCall(
				() =>
					backlog.getIssues({
						projectId: batch.map((p) => p.id),
						attachment: true,
						// 更新日などの変わりうる値で並べると、検索中に更新された課題でページの境目がずれる。
						sort: 'created',
						order: 'asc',
						count: ISSUES_PER_REQUEST,
						offset,
						updatedUntil,
					}),
				RETRY_OPTIONS,
			);

			for (const issue of issues) {
				const projectKey = projectKeys.get(issue.projectId);
				if (!projectKey || issue.attachments.length === 0) {
					continue;
				}

				const summary = summaries.get(projectKey) ?? {
					projectKey,
					issueCount: 0,
					fileCount: 0,
					size: 0,
				};
				summaries.set(projectKey, summary);
				summary.issueCount++;

				for (const attachment of issue.attachments) {
					summary.fileCount++;
					summary.size += attachment.size;
					targets.push({ issueKey: issue.issueKey, projectKey, attachment });
				}
			}

			if (issues.length < ISSUES_PER_REQUEST) {
				break;
			}
		}
	}

	return { targets, projects: [...summaries.values()], unjoinedProjectKeys };
}
