import dayjs from 'dayjs';

/**
 * `YYYY-MM-DD`形式の、実在する日付かどうか。
 * @param value
 */
export function isValidDate(value: string): boolean {
	return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value).format('YYYY-MM-DD') === value;
}
