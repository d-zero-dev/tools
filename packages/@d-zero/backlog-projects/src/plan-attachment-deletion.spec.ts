import type { Backlog } from 'backlog-js';

import { describe, expect, test, vi } from 'vitest';

vi.mock('@d-zero/shared/delay', () => ({ delay: () => Promise.resolve() }));

import { planAttachmentDeletion } from './plan-attachment-deletion.js';

/**
 * Creates an issue that has the given number of attachments of 10 bytes each.
 * @param id
 * @param projectId
 * @param fileCount
 */
function createIssue(id: number, projectId: number, fileCount: number) {
	return {
		id,
		projectId,
		issueKey: `P${projectId}-${id}`,
		attachments: Array.from({ length: fileCount }, (_, i) => ({
			id: id * 10 + i,
			name: `${i}.txt`,
			size: 10,
		})),
	};
}

/**
 * Creates a stand-in for the Backlog client that pages through the given issues.
 * @param options
 * @param options.joined
 * @param options.all
 * @param options.issues
 */
function createFakeBacklog(options: {
	joined: number[];
	all: number[];
	issues: ReturnType<typeof createIssue>[];
}) {
	const toProject = (id: number) => ({ id, projectKey: `P${id}` });
	const getIssues = vi.fn(
		(params: { projectId: number[]; offset: number; count: number }) =>
			Promise.resolve(
				options.issues
					.filter((issue) => params.projectId.includes(issue.projectId))
					.slice(params.offset, params.offset + params.count),
			),
	);
	const backlog = {
		getProjects: (params: { all: boolean }) =>
			Promise.resolve((params.all ? options.all : options.joined).map(toProject)),
		getIssues,
	} as unknown as Backlog;
	return { backlog, getIssues };
}

describe('planAttachmentDeletion', () => {
	test('collects every page and sums up by project', async () => {
		const issues = [
			...Array.from({ length: 150 }, (_, i) => createIssue(i + 1, 1, 1)),
			createIssue(500, 2, 3),
		];
		const { backlog, getIssues } = createFakeBacklog({
			joined: [1, 2],
			all: [1, 2],
			issues,
		});

		const plan = await planAttachmentDeletion(backlog, {
			updatedUntil: '2024-01-01',
			verbose: true,
		});

		expect(plan.targets).toHaveLength(153);
		expect(plan.projects).toEqual([
			{ projectKey: 'P1', issueCount: 150, fileCount: 150, size: 1500 },
			{ projectKey: 'P2', issueCount: 1, fileCount: 3, size: 30 },
		]);
		expect(getIssues).toHaveBeenCalledTimes(2);
		expect(getIssues).toHaveBeenLastCalledWith(
			expect.objectContaining({
				attachment: true,
				updatedUntil: '2024-01-01',
				offset: 100,
			}),
		);
	});

	test('reports the projects that the user has not joined', async () => {
		const { backlog } = createFakeBacklog({ joined: [1], all: [1, 2, 3], issues: [] });

		const plan = await planAttachmentDeletion(backlog, {
			updatedUntil: '2024-01-01',
			verbose: true,
		});

		expect(plan.unjoinedProjectKeys).toEqual(['P2', 'P3']);
	});

	test('does not search issues when there is no joined project', async () => {
		const { backlog, getIssues } = createFakeBacklog({
			joined: [],
			all: [],
			issues: [createIssue(1, 1, 1)],
		});

		const plan = await planAttachmentDeletion(backlog, {
			updatedUntil: '2024-01-01',
			verbose: true,
		});

		expect(getIssues).not.toHaveBeenCalled();
		expect(plan.targets).toEqual([]);
	});
});
