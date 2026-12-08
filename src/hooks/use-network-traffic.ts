import { Cache } from '@raycast/api';
import { useEffect, useState } from 'react';
import { NetworkSample, NetworkSpeed } from '../types/network';
import { CACHE_KEYS } from '../utils/constants';
import { ERR_NETWORK_STATS } from '../utils/messages';
import { calculateSpeed, getNetworkSample } from '../utils/network-stats';

const cache = new Cache({ namespace: 'throughput' });

export function useNetworkTraffic() {
	const [speed, setSpeed] = useState<NetworkSpeed | null>(null);
	const [interfaceName, setInterfaceName] = useState('—');
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		try {
			const current = getNetworkSample();
			setInterfaceName(current.interfaceName);

			const cached = cache.get(CACHE_KEYS.PREVIOUS_SAMPLE);
			if (cached) {
				const previous = JSON.parse(cached) as NetworkSample;
				setSpeed(calculateSpeed(previous, current));
			}

			cache.set(CACHE_KEYS.PREVIOUS_SAMPLE, JSON.stringify(current));
			setError(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : ERR_NETWORK_STATS);
		}
		setIsLoading(false);
	}, []);

	return { speed, isLoading, error, interfaceName };
}
