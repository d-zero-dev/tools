import { describe, it, expect } from 'vitest';

import { getDisconnectionFailuresForPage } from './get-disconnection-failures-for-page.js';

describe('getDisconnectionFailuresForPage', () => {
	const mixed = [
		{
			url: 'https://www.googletagmanager.com/gtm.js',
			errorText: 'net::ERR_CONNECTION_RESET',
		},
		{
			url: 'https://example.com/app.js',
			errorText: 'net::ERR_CONNECTION_RESET',
		},
		{
			url: 'https://example.com/style.css',
			errorText: 'net::ERR_ABORTED',
		},
	];

	it('defaults to same-host filtering using the page hostname', () => {
		expect(getDisconnectionFailuresForPage(mixed, 'example.com')).toStrictEqual([
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		]);
	});

	it('with scope all, returns every disconnection failure', () => {
		expect(getDisconnectionFailuresForPage(mixed, 'example.com', 'all')).toStrictEqual([
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		]);
	});

	it('does not mutate the input failedRequests array', () => {
		const input = [...mixed];
		getDisconnectionFailuresForPage(input, 'example.com');
		expect(input).toStrictEqual(mixed);
	});
});
