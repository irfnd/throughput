const ALPHA = 0.6;

export function ema(current: number, previous: number | null): number {
	if (previous === null) return current;
	return ALPHA * current + (1 - ALPHA) * previous;
}

export interface EmaState {
	download: number | null;
	upload: number | null;
}

export function applyEma(
	current: { downloadSpeed: number; uploadSpeed: number },
	prev: EmaState | null,
): { downloadSpeed: number; uploadSpeed: number; nextState: EmaState } {
	if (!prev || prev.download === null || prev.upload === null) {
		return {
			downloadSpeed: current.downloadSpeed,
			uploadSpeed: current.uploadSpeed,
			nextState: { download: current.downloadSpeed, upload: current.uploadSpeed },
		};
	}

	const downloadSpeed = ema(current.downloadSpeed, prev.download);
	const uploadSpeed = ema(current.uploadSpeed, prev.upload);

	return {
		downloadSpeed,
		uploadSpeed,
		nextState: { download: downloadSpeed, upload: uploadSpeed },
	};
}
