import { TrafficIconType } from '../types/preferences';

export const ICON_MAP: Record<TrafficIconType, string> = {
	bolt: '⚡',
	antenna: '📡',
	globe: '🌐',
	signal: '📶',
	link: '🔗',
	none: '',
};

export const CACHE_KEYS = {
	PREVIOUS_SAMPLE: 'previous-sample',
	SPEEDTEST_RESULT: 'speedtest-result',
	SPEEDTEST_LAST_RUN: 'speedtest-last-run',
} as const;
