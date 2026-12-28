import type * as childProcessModule from 'node:child_process';

import { execFileSync } from 'node:child_process';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('node:child_process', async (importOriginal) => {
	const actual = await importOriginal<typeof childProcessModule>();
	return { ...actual, execFileSync: vi.fn() };
});

import { resolveBacklogApiKey } from './resolve-backlog-api-key.js';

beforeEach(() => {
	vi.mocked(execFileSync).mockReset();
});

afterEach(() => {
	vi.unstubAllEnvs();
});

describe('resolveBacklogApiKey', () => {
	test('prefers BACKLOG_APIKEY and does not start dzenv', () => {
		vi.stubEnv('BACKLOG_APIKEY', 'key-from-env');

		expect(resolveBacklogApiKey()).toBe('key-from-env');
		expect(execFileSync).not.toHaveBeenCalled();
	});

	test('reads the dzenv credstore when BACKLOG_APIKEY is empty', () => {
		vi.stubEnv('BACKLOG_APIKEY', '');
		vi.mocked(execFileSync).mockReturnValue('key-from-dzenv\n');

		expect(resolveBacklogApiKey()).toBe('key-from-dzenv');
		expect(execFileSync).toHaveBeenCalledWith(
			'dzenv',
			['cred', 'read', 'backlog-org-d-zero-api-key'],
			expect.objectContaining({ encoding: 'utf8' }),
		);
	});

	test('throws without the output of dzenv when the command fails', () => {
		vi.stubEnv('BACKLOG_APIKEY', '');
		vi.mocked(execFileSync).mockImplementation(() => {
			throw Object.assign(new Error('Command failed'), { stdout: 'secret-output' });
		});

		let thrown: unknown;
		try {
			resolveBacklogApiKey();
		} catch (error) {
			thrown = error;
		}

		expect(thrown).toBeInstanceOf(Error);
		expect((thrown as Error).message).toContain('BACKLOG_APIKEY');
		expect((thrown as Error).message).not.toContain('secret-output');
		expect((thrown as Error).cause).toBeUndefined();
	});

	test('throws when the credstore returns an empty value', () => {
		vi.stubEnv('BACKLOG_APIKEY', '');
		vi.mocked(execFileSync).mockReturnValue('\n');

		expect(() => resolveBacklogApiKey()).toThrow('BACKLOG_APIKEY');
	});
});
