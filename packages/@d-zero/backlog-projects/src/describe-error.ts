/**
 * エラーを、端末に出してよい 1 行の文字列にする。
 *
 * backlog-js は API キーを URL のクエリに載せ、その URL をエラーのプロパティにも残す。
 * エラーオブジェクトをそのまま表示するとキーが端末やログに出るため、メッセージだけを
 * 取り出し、メッセージに含まれる URL のキーも伏せる。
 * @param error
 */
export function describeError(error: unknown): string {
	const message = error instanceof Error ? error.message : String(error);
	const details = getBacklogErrorMessages(error).join(' / ');
	const text = message && details ? `${message} (${details})` : message || details;
	return text.replaceAll(/apiKey=[^&\s"']*/gi, 'apiKey=***');
}

/**
 * Backlog のエラーレスポンスの本文から、エラーの内容を取り出す。
 * @param error
 */
function getBacklogErrorMessages(error: unknown): string[] {
	const { body } = (error ?? {}) as { body?: { errors?: { message?: string }[] } };
	return (body?.errors ?? []).flatMap(({ message }) => (message ? [message] : []));
}
