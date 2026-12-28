/**
 * Backlog API のレート制限に掛からないように、リクエストの間に置く待ち時間。
 */
export const API_DELAY_MS = 1000;

export const RETRY_OPTIONS = {
	retries: 5,
	interval: { random: { min: 5000, max: 15_000 } },
};
