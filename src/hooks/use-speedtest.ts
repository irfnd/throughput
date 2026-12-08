import { useCachedState, useExec } from '@raycast/utils';
import { existsSync } from 'fs';
import { useCallback, useMemo, useState } from 'react';
import { SpeedtestResult } from '../types/speedtest';
import { CACHE_KEYS } from '../utils/constants';
import { ERR_SPEEDTEST_NOT_INSTALLED, ERR_SPEEDTEST_PARSE } from '../utils/messages';

const SPEEDTEST_CANDIDATES = ['/opt/homebrew/bin/speedtest', '/usr/local/bin/speedtest'];

function resolveSpeedtestBin(): string | null {
	return SPEEDTEST_CANDIDATES.find(existsSync) ?? null;
}

export function useSpeedtest() {
	const [result, setResult] = useCachedState<SpeedtestResult | null>(CACHE_KEYS.SPEEDTEST_RESULT, null, {
		cacheNamespace: 'throughput',
	});
	const [lastRunAt, setLastRunAt] = useCachedState<string | null>(CACHE_KEYS.SPEEDTEST_LAST_RUN, null, {
		cacheNamespace: 'throughput',
	});
	const [isRunning, setIsRunning] = useState(false);
	const [manualError, setManualError] = useState<string | null>(null);

	const binPath = useMemo(() => resolveSpeedtestBin(), []);

	const {
		isLoading: execLoading,
		error: execError,
		revalidate: execRevalidate,
	} = useExec(binPath ?? '', ['--format=json', '--accept-license', '--accept-gdpr'], {
		execute: false,
		onWillExecute: () => {
			setManualError(null);
		},
		onData: (data: string) => {
			try {
				setResult(JSON.parse(data) as SpeedtestResult);
				setLastRunAt(new Date().toISOString());
			} catch {
				setManualError(ERR_SPEEDTEST_PARSE);
			}
			setIsRunning(false);
		},
		onError: (err) => {
			setManualError(err.message);
			setIsRunning(false);
		},
		parseOutput: ({ stdout }: { stdout: string }) => stdout,
	});

	const revalidate = useCallback(() => {
		if (!binPath) {
			setManualError(ERR_SPEEDTEST_NOT_INSTALLED);
			return;
		}
		setIsRunning(true);
		execRevalidate();
	}, [binPath, execRevalidate]);

	const isLoading = isRunning || execLoading;
	const error = manualError ?? (execError ? execError.message : null);

	return {
		result,
		isLoading,
		error,
		revalidate,
		lastRunAt: lastRunAt ? new Date(lastRunAt) : null,
	};
}
