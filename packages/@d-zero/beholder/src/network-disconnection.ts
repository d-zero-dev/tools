/**
 * Chromium network error codes that indicate a transient network disconnection.
 * When sub-resource requests fail with these errors, the page should be retried.
 *
 * These codes are defined in Chromium's net_error_list.h:
 * https://source.chromium.org/chromium/chromium/src/+/main:net/base/net_error_list.h
 *
 * Selection criteria: errors caused by transient connectivity loss (NIC flip,
 * Wi-Fi roaming, brief ISP outage). Permanent DNS or TLS errors
 * (e.g. ERR_NAME_NOT_RESOLVED, ERR_CERT_*) are excluded because retrying
 * the same page would not recover from them.
 *
 * To update: search net_error_list.h for new transient-connectivity codes
 * when upgrading the Puppeteer / Chromium version.
 */
export const NETWORK_DISCONNECTION_ERRORS: ReadonlySet<string> = new Set([
	'net::ERR_NETWORK_CHANGED',
	'net::ERR_INTERNET_DISCONNECTED',
	'net::ERR_CONNECTION_RESET',
	'net::ERR_NETWORK_IO_SUSPENDED',
	'net::ERR_CONNECTION_TIMED_OUT',
]);

/**
 * Which failed requests count as a page-level network disconnection.
 *
 * - `'same-host'`: only failures whose URL hostname string equals the page hostname
 * - `'all'`: any sub-resource disconnection failure (historical behavior)
 *
 * Why not eTLD+1 / subdomain matching: the scraper already classifies resources with
 * exact `hostname` equality. Widening to registrable domain would retry on CDN hosts
 * (`cdn.example.com`) that this option deliberately leaves as non-fatal under the
 * default, and `www.example.com` ≠ `example.com` stays consistent with that axis.
 * Why not same-origin: scheme/port differences are rare for sub-resources of the
 * same page and would diverge from the existing hostname-based `isExternal` check.
 */
export type NetworkDisconnectionScope = 'same-host' | 'all';

/**
 * Options for {@link findDisconnectionFailures}.
 *
 * `'same-host'` (including when `scope` is omitted) requires `pageHostname`.
 * `'all'` does not.
 *
 * Why not a single default for both call shapes: omitting the whole `options`
 * argument must keep the historical one-argument behavior (every disconnection
 * error, no host filter) so existing unit fixtures stay valid without rewrite.
 * When `options` is provided, omitted `scope` defaults to `'same-host'` so
 * passing only `pageHostname` cannot silently ignore the host filter.
 * Scraper code should call {@link getDisconnectionFailuresForPage} instead,
 * which always uses the page-scrape default of `'same-host'`.
 */
export type FindDisconnectionFailuresOptions =
	| {
			scope?: 'same-host';
			pageHostname: string;
	  }
	| {
			scope: 'all';
			pageHostname?: string;
	  };

/**
 * Returns the hostname of a request URL, or `null` when the URL cannot be
 * parsed or has no hostname (data:/blob:/opaque).
 * @param url - Failed request URL string from Puppeteer
 */
function requestHostname(url: string): string | null {
	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		return null;
	}
	return parsed.hostname || null;
}

/**
 * Checks whether any of the given failed requests were caused by a network disconnection.
 *
 * WHY optional host filter: third-party hosts (analytics, embeds, fonts CDNs) can
 * fail with `ERR_CONNECTION_RESET` on restricted networks even when the page body
 * loaded. Treating those as page-level disconnection discards reachable HTML.
 * Callers that still want the historical all-hosts strictness pass `scope: 'all'`.
 *
 * When `options` is omitted, every disconnection failure is returned (historical
 * one-argument contract). When `options` is provided, `scope` defaults to
 * `'same-host'` and failures are limited to exact `pageHostname` string equality
 * (www/apex/CDN subdomains do not match each other).
 * @param failedRequests - Array of failed request entries
 * @param options - Optional scope / page hostname for filtering
 * @returns The subset of failed requests caused by network disconnection, empty array if none
 * @example
 * ```ts
 * findDisconnectionFailures(failedRequests, {
 *   pageHostname: 'example.com',
 *   scope: 'same-host',
 * });
 * ```
 */
export function findDisconnectionFailures(
	failedRequests: ReadonlyArray<{ url: string; errorText: string }>,
	options?: FindDisconnectionFailuresOptions,
): Array<{ url: string; errorText: string }> {
	const disconnectionFailures = failedRequests.filter((r) =>
		NETWORK_DISCONNECTION_ERRORS.has(r.errorText),
	);

	// No options object: preserve the historical one-argument contract.
	if (!options) {
		return disconnectionFailures;
	}

	const scope = options.scope ?? 'same-host';
	if (scope === 'all') {
		return disconnectionFailures;
	}

	const { pageHostname } = options;
	return disconnectionFailures.filter((r) => requestHostname(r.url) === pageHostname);
}
