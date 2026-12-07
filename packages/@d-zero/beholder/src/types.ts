/**
 * Beholder type definitions for the page-level scraper.
 * @see {@link ./scraper.ts} for the Scraper class that produces these types
 * @see {@link ./dom-evaluation.ts} for DOM extraction functions (anchors, images, meta)
 * @module
 */

export type { ImageScanCode } from './image-scan-code.js';
export type { ExURL, ParseURLOptions } from '@d-zero/shared/parse-url';
export type { CompressType } from '@d-zero/shared/detect-compress';
export type { CDNType } from '@d-zero/shared/detect-cdn';
export type {
	Meta,
	OpenGraphMeta,
	OgArticleMeta,
	OgBookMeta,
	OgProfileMeta,
	OgMusicMeta,
	OgVideoNsMeta,
	TwitterMeta,
	FbMeta,
	FediverseMeta,
	AppleMeta,
	MsApplicationMeta,
	VerificationMeta,
	GoogleMeta,
	GeoMeta,
	CitationMeta,
	RdfaMeta,
	MicrodataMeta,
	AmpMeta,
	LegacyMeta,
	MobileMeta,
	MicroformatsMeta,
	PinterestMeta,
	SlackMeta,
	LinkedInMeta,
	ExperimentalMeta,
	WikiMeta,
	LinkMeta,
	LinkEntry,
	JsonLdEntry,
	OthersBucket,
	ScriptEntry,
	IframeEntry,
	TagsMeta,
	TagDetail,
	TagEntry,
	TagSource,
	ViewportMeta,
	RobotsMeta,
	ReferrerMeta,
	FormatDetectionMeta,
	HttpEquivMeta,
	HttpEquivRefresh,
	RawHeadEntry,
} from './meta/types.js';

import type { ImageScanCode } from './image-scan-code.js';
import type { Meta } from './meta/types.js';
import type { NetworkDisconnectionScope } from './network-disconnection.js';
import type { CDNType } from '@d-zero/shared/detect-cdn';
import type { CompressType } from '@d-zero/shared/detect-compress';
import type { ExURL } from '@d-zero/shared/parse-url';
import type { ConsoleMessageType } from 'puppeteer';

/**
 * Scraped page data returned by the scraper after successfully processing a page.
 */
export type PageData = {
	/** The parsed URL of the page. */
	url: ExURL;

	/** Chain of redirect URLs traversed to reach the final destination. */
	redirectPaths: string[];

	/** Whether this page is a target page (internal and within the crawl scope). */
	isTarget: boolean;

	/** Whether this page is external to the crawl scope. */
	isExternal: boolean;

	/** HTTP status code of the response. */
	status: number;

	/** HTTP status text of the response. */
	statusText: string;

	/** The Content-Type header value, or `null` if unavailable. */
	contentType: string | null;

	/** The Content-Length header value in bytes, or `null` if unavailable. */
	contentLength: number | null;

	/** Raw HTTP response headers, or `null` if unavailable. */
	responseHeaders: Record<string, string | string[] | undefined> | null;

	/** Extracted metadata from the page (title, description, OGP, etc.). */
	meta: Meta;

	/** List of anchor elements found on the page. */
	anchorList: AnchorData[];

	/** List of image elements found on the page. */
	imageList: ImageElement[];

	/** HTML snapshot of the rendered DOM. */
	html: string;

	/**
	 * Quantitative main-content metrics extracted in the browser after load.
	 * `null` when the page is non-HTML, external, non-HTTP, or otherwise not fully scraped.
	 * When HTML is scraped but no main region is found, this is still an object with empty arrays and `wordCount: 0`.
	 */
	mainContents: MainContentsData | null;

	/**
	 * `document.body.scrollHeight` at desktop-compact and mobile-small viewports.
	 * `null` when not measured (non-HTML, external, non-HTTP, or skipped).
	 */
	scrollHeight: ScrollHeightData | null;

	/**
	 * Per-device-preset outcome of the `<img>` element scan performed by
	 * `Scraper#fetchImages`, keyed the same way as {@link ScrollHeightData}.
	 * A field is `null` when that device preset's image scan was never
	 * attempted (non-HTML, external, non-HTTP page, or `captureImages: false`);
	 * otherwise it is an {@link ImageScanCode} recording why the scan
	 * succeeded, degraded, or was abandoned. See `IMAGE_SCAN_CODE`.
	 * @example
	 * ```ts
	 * if (pageData.imageScan.mobile === IMAGE_SCAN_CODE.SCROLL_HEIGHT_EXCEEDED) {
	 *   // mobile images were skipped due to an oversized scrollHeight
	 * }
	 * ```
	 */
	imageScan: ImageScanData;

	/** Always `false` for successfully scraped pages. See {@link SkippedPageData} for skipped pages. */
	isSkipped: false;
};

/**
 * `document.body.scrollHeight` measured at the scraper's desktop and mobile device presets.
 */
export type ScrollHeightData = {
	/** Height at `desktop-compact` (width 1280), or `null` if that preset failed. */
	desktop: number | null;
	/** Height at `mobile-small` (width 320 @ 2x), or `null` if that preset failed. */
	mobile: number | null;
};

/**
 * Per-device-preset {@link ImageScanCode} outcome of `Scraper#fetchImages`,
 * mirroring {@link ScrollHeightData}'s desktop/mobile shape.
 */
export type ImageScanData = {
	/** Outcome for `desktop-compact` (width 1280), or `null` if not attempted. */
	desktop: ImageScanCode | null;
	/** Outcome for `mobile-small` (width 320 @ 2x), or `null` if not attempted. */
	mobile: ImageScanCode | null;
};

/**
 * Quantitative metrics for the detected main content region of a page.
 * @example
 * ```ts
 * const { mainContents } = pageData;
 * if (mainContents) {
 *   console.log(mainContents.wordCount, mainContents.headings.length);
 * }
 * ```
 */
export type MainContentsData = {
	/** `document.title` trimmed. Empty string when the title is empty. */
	title: string;
	/**
	 * Identifying info for the detected main region element.
	 * `null` when no selector matched (arrays are empty and `wordCount` is `0`).
	 */
	main: MainContentsMainTag | null;
	/**
	 * Character count of the main region's `textContent` after whitespace removal.
	 * `0` when no main region was found or the text is whitespace-only.
	 */
	wordCount: number;
	/**
	 * Character count of `document.body` `textContent` after whitespace removal.
	 * Measured even when no main region is found (`0` if `body` is missing).
	 */
	bodyWordCount: number;
	/** Headings (`h1`–`h6`) inside the main region, in DOM order. */
	headings: MainContentsHeading[];
	/** Images (`img`, `input[type=image]`) inside the main region, in DOM order. */
	images: MainContentsImage[];
	/** Tables inside the main region, in DOM order. */
	tables: MainContentsTable[];
	/** Button-like elements inside the main region, in DOM order. */
	buttons: MainContentsButton[];
	/** Iframes inside the main region, in DOM order. */
	iframes: MainContentsIframe[];
	/** Videos inside the main region, in DOM order. */
	videos: MainContentsVideo[];
	/** Audios inside the main region, in DOM order. */
	audios: MainContentsAudio[];
	/** Canvases inside the main region, in DOM order. */
	canvases: MainContentsCanvas[];
};

/**
 * Identifying information about the DOM element used as the main content area.
 */
export type MainContentsMainTag = {
	/** Element tag name (e.g. `"MAIN"`, `"DIV"`), as reported by `nodeName`. */
	nodeName: string;
	/** The element's `id`, or `null` when empty/absent. */
	id: string | null;
	/** CSS class names on the element. */
	classList: string[];
	/** The WAI-ARIA `role` attribute value, or `null` when absent. */
	role: string | null;
	/**
	 * A simple diagnostic CSS selector built from tag + id + classes
	 * (not `@medv/finder`).
	 */
	selector: string;
};

/**
 * A heading element (`h1`–`h6`) found within the main content area.
 */
export type MainContentsHeading = {
	/** Heading text after whitespace removal, or `null` when empty. */
	text: string | null;
	/** Heading level from the tag name. */
	level: 1 | 2 | 3 | 4 | 5 | 6;
};

/**
 * An `<img>` or `<input type="image">` element found in the main content.
 */
export type MainContentsImage = {
	/** Resolved absolute `src` URL. */
	src: string;
	/** `alt` attribute value (may be an empty string). */
	alt: string;
};

/**
 * Structural summary of a `<table>` found within the main content.
 */
export type MainContentsTable = {
	/** Number of `<tr>` elements. */
	rows: number;
	/** Number of `th`/`td` cells in the first row, or `0` when there is no row. */
	cols: number;
	/** Whether the table contains a `<thead>`. */
	hasHeader: boolean;
	/** Whether the table contains a `<tfoot>`. */
	hasFooter: boolean;
	/** Whether any cell uses `colspan` or `rowspan`. */
	hasMergedCell: boolean;
};

/**
 * A button-like element found in the main content
 * (`button`, `[role=button]`, `[class*=button]`, `[class*=btn]`).
 */
export type MainContentsButton = {
	/** Element tag name (e.g. `"BUTTON"`, `"A"`, `"DIV"`). */
	nodeName: string;
	/** `role` attribute, or `null` when absent. */
	role: string | null;
	/** `type` for `<button>` / `<input>`, otherwise `null`. */
	type: string | null;
	/** Label text after whitespace removal, or `null` when empty. */
	text: string | null;
	/** `true` when `disabled` or `aria-disabled="true"`. */
	disabled: boolean;
};

/**
 * An `<iframe>` found in the main content.
 */
export type MainContentsIframe = {
	/** Resolved absolute `src` URL (empty string when unset). */
	src: string;
	/** `title` attribute, or `null` when the attribute is absent. */
	title: string | null;
	/** Raw `width` attribute string, or `null` when absent. */
	width: string | null;
	/** Raw `height` attribute string, or `null` when absent. */
	height: string | null;
};

/**
 * A `<video>` found in the main content.
 */
export type MainContentsVideo = {
	/**
	 * Resolved media URL: `currentSrc`, else `src` attribute, else first `source[src]`, else `""`.
	 */
	src: string;
	/** Resolved `poster` URL, or `null` when unset. */
	poster: string | null;
	/** IDL `width` in pixels. */
	width: number;
	/** IDL `height` in pixels. */
	height: number;
};

/**
 * An `<audio>` found in the main content.
 */
export type MainContentsAudio = {
	/**
	 * Resolved media URL: `currentSrc`, else `src` attribute, else first `source[src]`, else `""`.
	 */
	src: string;
};

/**
 * A `<canvas>` found in the main content.
 */
export type MainContentsCanvas = {
	/** IDL bitmap width. */
	width: number;
	/** IDL bitmap height. */
	height: number;
};

/**
 * Information about an image element found on a page.
 */
export type ImageElement = {
	/** The `src` attribute value of the image element. */
	src: string;

	/** The `currentSrc` property value (the actual URL loaded by the browser). */
	currentSrc: string;

	/** The `alt` attribute value of the image element. */
	alt: string;

	/** The CSS layout width of the image in pixels. */
	width: number;

	/** The CSS layout height of the image in pixels. */
	height: number;

	/** The intrinsic width of the image in pixels. */
	naturalWidth: number;

	/** The intrinsic height of the image in pixels. */
	naturalHeight: number;

	/** Whether the image uses lazy loading (`loading="lazy"` or IntersectionObserver). */
	isLazy: boolean;

	/** The viewport width at which this image was captured. */
	viewportWidth: number;

	/** The outer HTML source code of the image element. */
	sourceCode: string;
};

/**
 * Data for a page that was skipped during crawling due to keyword or path exclusion.
 */
export type SkippedPageData = {
	/** Always `true` for skipped pages. */
	isSkipped: true;

	/** The URL of the skipped page. */
	url: ExURL;

	/** The reason the page was skipped, with match details. */
	matched:
		| {
				/** Skipped due to a keyword match in the page content. */
				type: 'keyword';
				/** The text that matched the exclusion keyword. */
				text: string;
				/** The exclusion keywords that triggered the skip. */
				excludeKeywords: string[];
		  }
		| {
				/** Skipped due to a URL path pattern match. */
				type: 'path';
				/** The exclusion patterns that triggered the skip. */
				excludes: string[];
		  };
};

/**
 * A network resource (CSS, JS, image, etc.) captured during page scraping.
 */
export type Resource = {
	/** The URL of the resource. */
	url: ExURL;

	/** Whether the resource is from an external domain. */
	isExternal: boolean;

	/** Whether the resource request resulted in an error. */
	isError: boolean;

	/** HTTP status code, or `null` if the request failed. */
	status: number | null;

	/** HTTP status text, or `null` if the request failed. */
	statusText: string | null;

	/** The Content-Type header value, or `null` if unavailable. */
	contentType: string | null;

	/** The Content-Length header value in bytes, or `null` if unavailable. */
	contentLength: number | null;

	/** The compression algorithm used, or `false` if uncompressed. */
	compress: false | CompressType;

	/** The CDN provider detected from response headers, or `false` if none detected. */
	cdn: false | CDNType;

	/** Raw HTTP response headers, or `null` if unavailable. */
	headers: Record<string, string | string[] | undefined> | null;
};

/**
 * Data extracted from an anchor element (`<a>` or `<area>`) on a page.
 */
export type AnchorData = {
	/**
	 * Extracts the value of the `href` attribute from anchor element (`<a>` `<area>`)
	 */
	href: ExURL;

	/**
	 * The accessible name of the anchor element
	 */
	textContent: string;

	/**
	 * Whether the anchor points to an external URL.
	 * Set by `processAnchors()` in the crawler; not available in the sub-process.
	 */
	isExternal?: boolean;
};

/**
 * A network request/response log entry captured during page scraping via Puppeteer.
 */
export type NetworkLog = {
	/** The URL of the network request. */
	url: ExURL;

	/** HTTP status code of the response, or `null` if the request failed. */
	status: number | null;

	/** The Content-Length of the response body in bytes. */
	contentLength: number;

	/** The Content-Type of the response. */
	contentType: string;

	/** Whether the request resulted in an error. */
	isError: boolean;

	/** Details of the outgoing HTTP request. */
	request: {
		/** Timestamp of the request in milliseconds. */
		ts: number;
		/** HTTP request headers. */
		headers: Record<string, string>;
		/** HTTP method used (e.g., "GET", "POST"). */
		method: string;
	};

	/** Details of the HTTP response, absent if the request failed. */
	response?: {
		/** Timestamp of the response in milliseconds. */
		ts: number;
		/** HTTP status code. */
		status: number;
		/** HTTP status text. */
		statusText: string;
		/** Whether the response was served from cache. */
		fromCache: boolean;
		/** HTTP response headers. */
		headers: Record<string, string>;
	};
};

/**
 * The result of a single page scrape operation.
 * Encapsulates the outcome and all captured sub-resources.
 */
export type ScrapeResult = {
	/**
	 * The type of result:
	 * - `"success"` - Scraping completed successfully.
	 * - `"skipped"` - The page was skipped due to an exclusion rule.
	 * - `"error"` - An error occurred during scraping.
	 */
	type: 'success' | 'skipped' | 'error';
	/** The full page data, present when `type` is `"success"`. */
	pageData?: PageData;
	/** All sub-resources captured during the page load. */
	resources: ResourceEntry[];
	/** All console messages and uncaught page errors captured during the page load. */
	consoleLogs: ConsoleLogEntry[];
	/** Details about why the page was ignored, present when `type` is `"skipped"`. */
	ignored?: { url: ExURL; matchedText: string; excludeKeywords: string[] };
	/** Error details, present when `type` is `"error"`. */
	error?: { name: string; message: string; stack?: string; shutdown: boolean };
	/** Sub-resource requests that failed during page loading (e.g., due to network disconnection). */
	failedRequests?: ReadonlyArray<{ url: string; errorText: string }>;
};

/**
 * A single sub-resource entry captured during page scraping.
 * Represents one network resource (CSS, JS, image, etc.) loaded by a page.
 */
export type ResourceEntry = {
	/** The network log entry containing request/response timing and headers. */
	log: NetworkLog;
	/** The resource metadata (without UID, which is assigned by the archive layer). */
	resource: Omit<Resource, 'uid'>;
	/** The URL (without hash) of the page that triggered this resource load. */
	pageUrl: string;
};

/**
 * A single console message or uncaught page error captured during page scraping.
 * Captured via Puppeteer's `console` and `pageerror` page events; internal pages only.
 */
export type ConsoleLogEntry = {
	/** The URL (without hash) of the page that produced this message. */
	pageUrl: string;
	/**
	 * The console message type (Puppeteer's `ConsoleMessageType`, e.g. `"log"`, `"warn"`, `"error"`),
	 * or `"pageerror"` for an uncaught exception / unhandled Promise rejection.
	 */
	type: ConsoleMessageType | 'pageerror';
	/** The message text, or the error's `message` for `"pageerror"` entries. */
	text: string;
	/**
	 * Arguments passed to the console call, resolved via `JSHandle.jsonValue()`.
	 * An individual argument is `undefined` when it could not be resolved (e.g. a
	 * destroyed execution context or a value `jsonValue()` cannot serialize).
	 * Always empty for `"pageerror"` entries.
	 */
	args: unknown[];
	/** Source location of the message, or `undefined` when unavailable (always `undefined` for `"pageerror"`). */
	location?: { url?: string; lineNumber?: number; columnNumber?: number };
	/** Stack trace text, present only for `"pageerror"` entries. */
	stack?: string;
	/** Timestamp (ms since epoch) when the message was captured. */
	ts: number;
};

/**
 * Event payload describing a phase transition in the scraping lifecycle.
 * Phases proceed roughly in order: scrapeStart -> openPage ->
 * loadDOMContent -> waitNetworkIdle -> getHTML -> getAnchors -> getMeta ->
 * extractImages -> getImages -> scrapeEnd.
 */
export type ChangePhaseEvent = {
	/** The process ID of the scraper worker. */
	pid: number;
	/**
	 * The name of the current scraping phase.
	 *
	 * - `scrapeStart` - Scraping has begun for a URL.
	 * - `launchBrowser` - A browser instance is being launched.
	 * - `headRequest` - Performing an HTTP HEAD request to check the destination.
	 * - `headRequestTimeout` - The HEAD request timed out.
	 * - `newPage` - A new browser page/tab is being created.
	 * - `openPage` - Navigating the browser page to the target URL.
	 * - `loadDOMContent` - Marker after `page.goto()` has completed for an HTML
	 *   response (no additional wait; DOMContentLoaded already happened under
	 *   goto's default `waitUntil: 'load'`).
	 * - `waitNetworkIdle` - Best-effort wait for network activity to cease
	 *   (timeout or other failures do not abort the scrape; HTML may reflect a
	 *   still-busy page). Settle is network-linked only — pure timer-driven DOM
	 *   updates after a quiet network are outside the contract.
	 * - `getHTML` - Extracting the page HTML content.
	 * - `setViewport` - Setting the browser viewport dimensions.
	 * - `scrollToBottom` - Scrolling the page to trigger lazy-loaded content.
	 * - `extractImages` - Starting the image extraction pipeline.
	 * - `waitImageLoad` - Waiting for images to finish loading on the page.
	 * - `getImages` - Extracting image element data from the page.
	 * - `getAnchors` - Extracting anchor/link data from the page.
	 * - `getMeta` - Extracting meta tag information from the page.
	 * - `pageSkipped` - The page matched an exclusion rule and is being skipped.
	 * - `retryWait` - Waiting before a retry attempt after a transient failure.
	 * - `retryExhausted` - All retry attempts exhausted; giving up on this operation.
	 * - `scrapeEnd` - Scraping has completed for this URL.
	 * - `beforeCleanup` - The scraper is about to clean up resources.
	 * - `cleanedUp` - The scraper has finished cleaning up.
	 */
	name:
		| 'scrapeStart'
		| 'launchBrowser'
		| 'headRequest'
		| 'headRequestTimeout'
		| 'newPage'
		| 'openPage'
		| 'loadDOMContent'
		| 'waitNetworkIdle'
		| 'getHTML'
		| 'setViewport'
		| 'scrollToBottom'
		| 'extractImages'
		| 'waitImageLoad'
		| 'getImages'
		| 'getAnchors'
		| 'getMeta'
		| 'pageSkipped'
		| 'retryWait'
		| 'retryExhausted'
		| 'scrapeEnd'
		| 'beforeCleanup'
		| 'cleanedUp';
	/** The URL being scraped, or `null` when the phase is not URL-specific (e.g., setViewport). */
	url: ExURL | null;
	/** Whether the URL being scraped is external to the crawl scope. */
	isExternal: boolean;
	/** An optional human-readable message providing additional context about the phase. */
	message: string;
};

/**
 * Streaming event types emitted by the Scraper.
 * Result events (success, skipped, error) are returned as values,
 * not emitted as events.
 */
export type ScraperEventTypes = {
	/**
	 * Emitted when a sub-resource response is captured during page loading.
	 * Only fires for internal (non-external) pages.
	 */
	resourceResponse: {
		/** The process ID of the scraper worker. */
		pid: number;
		/** The URL of the page being scraped. */
		url: ExURL;
		/** Network log entry for the resource request/response. */
		log: NetworkLog;
		/** The resource metadata (without UID, which is assigned later by the archive). */
		resource: Omit<Resource, 'uid'>;
	};
	/**
	 * Emitted when the scraper transitions between lifecycle phases.
	 */
	changePhase: ChangePhaseEvent;
};

/**
 * Configuration options for the Scraper.
 */
export type ScraperOptions = {
	/** Whether the URL is external to the crawl scope. */
	isExternal: boolean;
	/** Whether to capture image element data from the page. */
	captureImages: boolean;
	/** Keywords or patterns that, if found in the page HTML, cause the page to be skipped. */
	excludeKeywords: string[];
	/** When `true`, only metadata is fetched (via HEAD request) without full browser scraping. */
	metadataOnly: boolean;
	/** Timeout in ms for waiting lazy-loaded images to finish loading. Defaults to 5000. */
	imageLoadTimeout: number;
	/** When `true`, query parameters are stripped from URLs during parsing. */
	disableQueries: boolean;
	/** Number of retries for network operations. Overrides `@retryable` default. */
	retries?: number;
	/** Pre-fetched HEAD check result. When provided, scrapeStart() skips the HEAD request. */
	headCheckResult?: PageData;
	/** Timeout (ms) for page.goto(). Default: 60_000 (60s). */
	navigationTimeout?: number;
	/**
	 * Timeout (ms) for DOM evaluation operations (meta/image/anchor extraction).
	 * Bounds how long extraction may hang on a page with an unresponsive main thread.
	 * Default: 180_000 (180s, aligned with the upstream retryable timeout).
	 */
	domEvaluationTimeout?: number;
	/**
	 * CSS selector prepended to the default main-content detection list
	 * (highest priority). When omitted or `null`, only the built-in selectors are used.
	 */
	mainContentSelector?: string | null;
	/**
	 * Which failed sub-resource requests count as a page-level network
	 * disconnection that triggers retry.
	 *
	 * WHY default `'same-host'`: third-party hosts (tag managers, embeds, font
	 * CDNs) can fail with Chromium disconnection codes on restricted networks
	 * while the page body itself loaded. Treating those as page failure drops
	 * reachable anchors/HTML. Use `'all'` to restore the historical strictness
	 * that retries on any sub-resource disconnection error.
	 *
	 * Matching is exact hostname equality (not eTLD+1 / subdomain / origin).
	 * Defaults to `'same-host'` when omitted. `failedRequests` on the result
	 * still lists every failure regardless of this setting.
	 * @example
	 * ```ts
	 * // Historical strictness: retry when any sub-resource disconnects
	 * await scraper.scrapeStart(page, url, {
	 *   networkDisconnectionScope: 'all',
	 * });
	 * ```
	 */
	networkDisconnectionScope?: NetworkDisconnectionScope;
};
