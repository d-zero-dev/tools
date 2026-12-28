import type { DeletionPlan } from './plan-attachment-deletion.js';

import { kbSize } from '@d-zero/shared/filesize';

/**
 * 削除対象の集計を、実行前の確認に見せる文字列にする。
 * @param plan
 */
export function formatDeletionPlan(plan: DeletionPlan): string {
	const total = { issueCount: 0, fileCount: 0, size: 0 };
	const lines: string[] = [];

	for (const project of plan.projects) {
		total.issueCount += project.issueCount;
		total.fileCount += project.fileCount;
		total.size += project.size;
		lines.push(`${project.projectKey}: ${formatCounts(project)}`);
	}

	lines.push(`合計: ${formatCounts(total)}`);

	if (plan.unjoinedProjectKeys.length > 0) {
		lines.push(
			`対象外（未参加のプロジェクト ${plan.unjoinedProjectKeys.length} 件）: ${plan.unjoinedProjectKeys.join(', ')}`,
		);
	}

	return lines.join('\n');
}

/**
 *
 * @param counts
 * @param counts.issueCount
 * @param counts.fileCount
 * @param counts.size
 */
function formatCounts(counts: { issueCount: number; fileCount: number; size: number }) {
	return `課題 ${counts.issueCount} 件 / ファイル ${counts.fileCount} 件 / ${kbSize(counts.size)}`;
}
