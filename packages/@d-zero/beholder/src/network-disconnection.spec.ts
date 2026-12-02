import { describe, it, expect } from 'vitest';

import {
	NETWORK_DISCONNECTION_ERRORS,
	findDisconnectionFailures,
} from './network-disconnection.js';

describe('NETWORK_DISCONNECTION_ERRORS', () => {
	it('contains the expected error codes', () => {
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_NETWORK_CHANGED')).toBe(true);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_INTERNET_DISCONNECTED')).toBe(true);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_CONNECTION_RESET')).toBe(true);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_NETWORK_IO_SUSPENDED')).toBe(true);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_CONNECTION_TIMED_OUT')).toBe(true);
	});

	it('does not contain unrelated error codes', () => {
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_NAME_NOT_RESOLVED')).toBe(false);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_CERT_COMMON_NAME_INVALID')).toBe(
			false,
		);
		expect(NETWORK_DISCONNECTION_ERRORS.has('net::ERR_ABORTED')).toBe(false);
	});
});

describe('findDisconnectionFailures', () => {
	it('returns empty array when no failed requests', () => {
		expect(findDisconnectionFailures([])).toStrictEqual([]);
	});

	it('returns empty array when failures are not network disconnection errors', () => {
		const failures = [
			{ url: 'https://example.com/style.css', errorText: 'net::ERR_ABORTED' },
			{ url: 'https://example.com/script.js', errorText: 'net::ERR_NAME_NOT_RESOLVED' },
		];
		expect(findDisconnectionFailures(failures)).toStrictEqual([]);
	});

	it('returns only disconnection failures from mixed failures', () => {
		const failures = [
			{ url: 'https://example.com/style.css', errorText: 'net::ERR_ABORTED' },
			{
				url: 'https://example.com/font.woff2',
				errorText: 'net::ERR_INTERNET_DISCONNECTED',
			},
			{ url: 'https://example.com/script.js', errorText: 'net::ERR_CONNECTION_RESET' },
			{ url: 'https://example.com/image.png', errorText: 'net::ERR_FAILED' },
		];
		const result = findDisconnectionFailures(failures);
		expect(result).toStrictEqual([
			{
				url: 'https://example.com/font.woff2',
				errorText: 'net::ERR_INTERNET_DISCONNECTED',
			},
			{ url: 'https://example.com/script.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('returns all failures when all are disconnection errors', () => {
		const failures = [
			{ url: 'https://example.com/a.js', errorText: 'net::ERR_NETWORK_CHANGED' },
			{ url: 'https://example.com/b.css', errorText: 'net::ERR_CONNECTION_TIMED_OUT' },
			{ url: 'https://example.com/c.png', errorText: 'net::ERR_NETWORK_IO_SUSPENDED' },
		];
		const result = findDisconnectionFailures(failures);
		expect(result).toHaveLength(3);
	});

	it('with scope same-host, returns only same-host disconnection failures', () => {
		const failures = [
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://fonts.gstatic.com/s/font.woff2',
				errorText: 'net::ERR_CONNECTION_TIMED_OUT',
			},
		];
		const result = findDisconnectionFailures(failures, {
			pageHostname: 'example.com',
			scope: 'same-host',
		});
		expect(result).toStrictEqual([
			{ url: 'https://example.com/app.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('with scope same-host, returns empty when only third-party disconnection failures exist', () => {
		const failures = [
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://www.youtube.com/iframe_api',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		expect(
			findDisconnectionFailures(failures, {
				pageHostname: 'www.example.com',
				scope: 'same-host',
			}),
		).toStrictEqual([]);
	});

	it('with scope all, returns every disconnection failure regardless of host', () => {
		const failures = [
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		const result = findDisconnectionFailures(failures, {
			pageHostname: 'example.com',
			scope: 'all',
		});
		expect(result).toStrictEqual(failures);
	});

	it('with scope same-host, excludes hostless or unparsable failure URLs', () => {
		const failures = [
			{ url: 'not-a-url', errorText: 'net::ERR_CONNECTION_RESET' },
			{ url: 'data:text/plain,hi', errorText: 'net::ERR_CONNECTION_RESET' },
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		const result = findDisconnectionFailures(failures, {
			pageHostname: 'example.com',
			scope: 'same-host',
		});
		expect(result).toStrictEqual([
			{ url: 'https://example.com/app.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('with options but omitted scope, defaults to same-host filtering', () => {
		const failures = [
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		const result = findDisconnectionFailures(failures, {
			pageHostname: 'example.com',
		});
		expect(result).toStrictEqual([
			{ url: 'https://example.com/app.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('with scope same-host, still drops non-disconnection errors from mixed input', () => {
		const failures = [
			{ url: 'https://example.com/style.css', errorText: 'net::ERR_ABORTED' },
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		expect(
			findDisconnectionFailures(failures, {
				pageHostname: 'example.com',
				scope: 'same-host',
			}),
		).toStrictEqual([
			{ url: 'https://example.com/app.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('with scope same-host, requires exact hostname equality (not subdomain)', () => {
		const failures = [
			{
				url: 'https://www.example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://cdn.example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
			{
				url: 'https://example.com/app.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		expect(
			findDisconnectionFailures(failures, {
				pageHostname: 'example.com',
				scope: 'same-host',
			}),
		).toStrictEqual([
			{ url: 'https://example.com/app.js', errorText: 'net::ERR_CONNECTION_RESET' },
		]);
	});

	it('with scope all, pageHostname may be omitted', () => {
		const failures = [
			{
				url: 'https://www.googletagmanager.com/gtm.js',
				errorText: 'net::ERR_CONNECTION_RESET',
			},
		];
		expect(findDisconnectionFailures(failures, { scope: 'all' })).toStrictEqual(failures);
	});
});
