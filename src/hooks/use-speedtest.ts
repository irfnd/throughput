import { useCachedState } from '@raycast/utils';
import { execFile } from 'child_process';
import { existsSync } from 'fs';
import { useCallback, useState } from 'react';
import { SpeedtestResult } from '../types/speedtest';
import { CACHE_KEYS } from '../utils/constants';
import { ERR_SPEEDTEST_NOT_INSTALLED, ERR_SPEEDTEST_PARSE } from '../utils/messages';

const SPEEDTEST_CANDIDATES = ['/opt/homebrew/bin/speedtest', '/usr/local/bin/speedtest'];

function resolveSpeedtestBin(): string | null {
	return SPEEDTEST_CANDIDATES.find(existsSync) ?? null;
}

export function useSpeedtest() {
	const [result, setResult] = useCachedState<SpeedtestResult | null>(CACHE_KEYS.SPEEDTEST_RESULT, null);
	const [lastRunAt, setLastRunAt] = useCachedState<string | null>(CACHE_KEYS.SPEEDTEST_LAST_RUN, null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const revalidate = useCallback(() => {
		const bin = resolveSpeedtestBin();
		if (!bin) {
			setError(ERR_SPEEDTEST_NOT_INSTALLED);
			return;
		}

		setIsLoading(true);
		setError(null);

		execFile(bin, ['--format=json', '--accept-license', '--accept-gdpr'], (err, stdout, stderr) => {
			if (err) {
				setError(stderr || err.message);
				setIsLoading(false);
				return;
			}

			try {
				setResult(JSON.parse(stdout) as SpeedtestResult);
				setLastRunAt(new Date().toISOString());
			} catch {
				setError(ERR_SPEEDTEST_PARSE);
			}
			setIsLoading(false);
		});
	}, []);

	return {
		result,
		isLoading,
		error,
		revalidate,
		lastRunAt: lastRunAt ? new Date(lastRunAt) : null,
	};
}
