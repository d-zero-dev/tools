import { describe, expect, test } from 'vitest';

import { describeError } from './describe-error.js';

describe('describeError', () => {
	test('returns the message of an error', () => {
		expect(describeError(new Error('fetch failed'))).toBe('fetch failed');
	});

	test('masks the API key in a URL', () => {
		const error = new TypeError(
			'Failed to parse URL from https://backlog.example/api/v2/issues?apiKey=SECRET&count=1',
		);

		expect(describeError(error)).toBe(
			'Failed to parse URL from https://backlog.example/api/v2/issues?apiKey=***&count=1',
		);
	});

	test('adds the messages of the Backlog response body and ignores the URL', () => {
		const error = Object.assign(new Error('Forbidden'), {
			url: 'https://backlog.example/api/v2/issues?apiKey=SECRET',
			body: { errors: [{ message: 'No permission.' }] },
		});

		expect(describeError(error)).toBe('Forbidden (No permission.)');
	});

	test('stringifies a thrown value that is not an error', () => {
		expect(describeError('apiKey=SECRET')).toBe('apiKey=***');
	});
});
