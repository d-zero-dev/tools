import type * as retryModule from '@d-zero/shared/retry';
import type { Backlog } from 'backlog-js';

import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@d-zero/shared/delay', () => ({ delay: () => Promise.resolve() }));
vi.mock('@d-zero/shared/retry', async (importOriginal) => ({
	...(await importOriginal<typeof retryModule>()),
	retryCall: (fn: () => Promise<unknown>) => fn(),
}));

import { deleteAttachments } from './delete-attachments.js';

let outDir: string;

beforeEach(async () => {
	outDir = await mkdtemp(path.join(tmpdir(), 'backlog-projects-'));
});

afterEach(async () => {
	await rm(outDir, { recursive: true, force: true });
});

/**
 * Creates a stand-in for the Backlog client with one issue that has the attachments.
 * @param attachmentIds
 */
function createFakeBacklog(attachmentIds: number[]) {
	const calls: string[] = [];
	const deleteIssueAttachment = vi.fn((_issueKey: string, id: string) => {
		calls.push(`delete:${id}`);
		return Promise.resolve({ id: Number(id) });
	});
	const getIssueAttachment = vi.fn((_issueKey: string, id: number) => {
		calls.push(`download:${id}`);
		return Promise.resolve({ body: Readable.from([`content of ${id}`]) });
	});
	const backlog = {
		getProjects: () => Promise.resolve([{ id: 1, projectKey: 'AAA' }]),
		getIssues: () =>
			Promise.resolve([
				{
					projectId: 1,
					issueKey: 'AAA-1',
					attachments: attachmentIds.map((id) => ({
						id,
						name: `${id}.txt`,
						size: `content of ${id}`.length,
						created: '2020-01-02T00:00:00Z',
					})),
				},
			]),
		getIssueAttachment,
		deleteIssueAttachment,
	} as unknown as Backlog;
	return { backlog, calls, getIssueAttachment, deleteIssueAttachment };
}

describe('deleteAttachments', () => {
	test('saves each file before deleting it', async () => {
		const { backlog, calls } = createFakeBacklog([1]);

		const result = await deleteAttachments(backlog, {
			updatedUntil: '2024-01-01',
			outDir,
			verbose: true,
		});

		expect(result).toEqual({ canceled: false, deletedCount: 1, failures: [] });
		expect(calls).toEqual(['download:1', 'delete:1']);
		const saved = path.join(outDir, 'AAA', 'AAA-1', '20200102_1_1.txt');
		expect(await readFile(saved, 'utf8')).toBe('content of 1');
		expect(JSON.parse(await readFile(`${saved}.json`, 'utf8'))).toEqual({ id: 1 });
	});

	test('touches nothing when the plan is not confirmed', async () => {
		const { backlog, calls } = createFakeBacklog([1, 2]);
		const confirm = vi.fn(() => false);

		const result = await deleteAttachments(backlog, {
			updatedUntil: '2024-01-01',
			outDir,
			verbose: true,
			confirm,
		});

		expect(confirm).toHaveBeenCalledWith(
			expect.objectContaining({
				projects: [{ projectKey: 'AAA', issueCount: 1, fileCount: 2, size: 24 }],
			}),
		);
		expect(result).toEqual({ canceled: true, deletedCount: 0, failures: [] });
		expect(calls).toEqual([]);
	});

	test('does not ask for confirmation when there is no target', async () => {
		const { backlog } = createFakeBacklog([]);
		const confirm = vi.fn(() => true);

		const result = await deleteAttachments(backlog, {
			updatedUntil: '2024-01-01',
			outDir,
			verbose: true,
			confirm,
		});

		expect(confirm).not.toHaveBeenCalled();
		expect(result).toEqual({ canceled: false, deletedCount: 0, failures: [] });
	});

	test('keeps a file on Backlog when the saved size differs', async () => {
		const { backlog, getIssueAttachment, deleteIssueAttachment } = createFakeBacklog([1]);
		getIssueAttachment.mockResolvedValue({ body: Readable.from(['cut']) });

		const result = await deleteAttachments(backlog, {
			updatedUntil: '2024-01-01',
			outDir,
			verbose: true,
		});

		expect(result.deletedCount).toBe(0);
		expect(result.failures).toHaveLength(1);
		expect(deleteIssueAttachment).not.toHaveBeenCalled();
	});

	test('keeps a file on Backlog when its download fails and continues with the rest', async () => {
		const { backlog, getIssueAttachment, deleteIssueAttachment } = createFakeBacklog([
			1, 2,
		]);
		// Files are processed in parallel, so the call order does not identify the file.
		getIssueAttachment.mockImplementation((_issueKey, id) =>
			id === 1
				? Promise.reject(new Error('GET /attachments/1?apiKey=SECRET'))
				: Promise.resolve({ body: Readable.from([`content of ${id}`]) }),
		);

		const result = await deleteAttachments(backlog, {
			updatedUntil: '2024-01-01',
			outDir,
			verbose: true,
		});

		expect(result.deletedCount).toBe(1);
		expect(result.failures).toEqual([
			{
				issueKey: 'AAA-1',
				fileName: '1.txt',
				reason: 'GET /attachments/1?apiKey=***',
			},
		]);
		expect(deleteIssueAttachment.mock.calls).toEqual([['AAA-1', '2']]);
	});
});
