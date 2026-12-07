import type { NetworkDisconnectionScope } from './network-disconnection.js';

import { findDisconnectionFailures } from './network-disconnection.js';

/**
 * Page-scrape entry for disconnection detection: applies the Scraper default
 * of `'same-host'` and always passes the page hostname into the filter.
 *
 * WHY a wrapper over {@link findDisconnectionFailures}: the helper keeps a
 * one-argument historical contract (no host filter) for existing unit callers.
 * Scraper must not call that one-argument form, or third-party resets would
 * again fail the whole page. This function is the only call shape `#fetchData`
 * should use.
 * @param failedRequests - All failed sub-resource requests collected so far
 * @param pageHostname - Hostname of the page body URL
 * @param scope - Override for the Scraper option; defaults to `'same-host'`
 * @returns Disconnection failures that should trigger a page-level retry
 * @example
 * ```ts
 * getDisconnectionFailuresForPage(failedRequests, 'example.com');
 * getDisconnectionFailuresForPage(failedRequests, 'example.com', 'all');
 * ```
 */
export function getDisconnectionFailuresForPage(
	failedRequests: ReadonlyArray<{ url: string; errorText: string }>,
	pageHostname: string,
	scope: NetworkDisconnectionScope = 'same-host',
): Array<{ url: string; errorText: string }> {
	if (scope === 'all') {
		return findDisconnectionFailures(failedRequests, { scope: 'all' });
	}
	return findDisconnectionFailures(failedRequests, {
		pageHostname,
		scope: 'same-host',
	});
}
