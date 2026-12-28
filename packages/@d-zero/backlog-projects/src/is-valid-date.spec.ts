import { describe, expect, test } from 'vitest';

import { isValidDate } from './is-valid-date.js';

describe('isValidDate', () => {
	test('accepts an existing date in YYYY-MM-DD', () => {
		expect(isValidDate('2024-02-29')).toBe(true);
	});

	test.each(['', '2024', '2024/01/01', '2024-1-1', '2024-13-01', '2023-02-29', 'today'])(
		'rejects %j',
		(value) => {
			expect(isValidDate(value)).toBe(false);
		},
	);
});
