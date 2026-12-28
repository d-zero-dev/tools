import { describe, expect, test } from 'vitest';

import { formatDeletionPlan } from './format-deletion-plan.js';

describe('formatDeletionPlan', () => {
	test('lists each project and the total', () => {
		const text = formatDeletionPlan({
			targets: [],
			projects: [
				{ projectKey: 'AAA', issueCount: 1, fileCount: 2, size: 2048 },
				{ projectKey: 'BBB', issueCount: 3, fileCount: 4, size: 1024 },
			],
			unjoinedProjectKeys: [],
		});

		expect(text).toBe(
			[
				'AAA: 課題 1 件 / ファイル 2 件 / 2KB',
				'BBB: 課題 3 件 / ファイル 4 件 / 1KB',
				'合計: 課題 4 件 / ファイル 6 件 / 3KB',
			].join('\n'),
		);
	});

	test('names the projects that are out of reach', () => {
		const text = formatDeletionPlan({
			targets: [],
			projects: [],
			unjoinedProjectKeys: ['CCC', 'DDD'],
		});

		expect(text).toContain('対象外（未参加のプロジェクト 2 件）: CCC, DDD');
	});
});
