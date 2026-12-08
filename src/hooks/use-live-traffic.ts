import { useEffect, useRef, useState } from 'react';
import { NetworkSample, NetworkSpeed } from '../types/network';
import { EmaState, applyEma } from '../utils/ema';
import { ERR_NETWORK_STATS } from '../utils/messages';
import { calculateSpeed, getNetworkSample } from '../utils/network-stats';

const LIVE_INTERVAL_MS = 1000;

export interface LiveTrafficState {
	speed: NetworkSpeed | null;
	interfaceName: string;
	isLoading: boolean;
	error: string | null;
}

function sample(): { current: NetworkSample; calculatedSpeed: (prev: NetworkSample) => NetworkSpeed | null } {
	const current = getNetworkSample();
	return {
		current,
		calculatedSpeed: (prev: NetworkSample) => {
			const raw = calculateSpeed(prev, current);
			if (raw.downloadSpeed === 0 && raw.uploadSpeed === 0 && prev.interfaceName !== current.interfaceName) return null;
			return raw;
		},
	};
}

export function useLiveTraffic(): LiveTrafficState {
	const [speed, setSpeed] = useState<NetworkSpeed | null>(null);
	const [interfaceName, setInterfaceName] = useState('—');
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const prevSampleRef = useRef<NetworkSample | null>(null);
	const emaRef = useRef<EmaState | null>(null);
	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		function tick() {
			try {
				const { current, calculatedSpeed } = sample();

				if (!mountedRef.current) return;

				setInterfaceName(current.interfaceName);

				if (prevSampleRef.current) {
					const isInterfaceChanged = prevSampleRef.current.interfaceName !== current.interfaceName;
					if (isInterfaceChanged) emaRef.current = null;
					const raw = calculatedSpeed(prevSampleRef.current);

					if (raw === null) {
						setSpeed({ downloadSpeed: 0, uploadSpeed: 0, timestamp: current.timestamp });
						emaRef.current = null;
					} else {
						const { downloadSpeed, uploadSpeed, nextState } = applyEma(
							{ downloadSpeed: raw.downloadSpeed, uploadSpeed: raw.uploadSpeed },
							emaRef.current,
						);
						emaRef.current = nextState;
						setSpeed({ downloadSpeed, uploadSpeed, timestamp: raw.timestamp });
					}
				}

				prevSampleRef.current = current;
				setError(null);
			} catch (e) {
				if (mountedRef.current) setError(e instanceof Error ? e.message : ERR_NETWORK_STATS);
			}
		}

		// Initial sync sample — same flow as menu-bar
		try {
			const initial = getNetworkSample();
			setInterfaceName(initial.interfaceName);
			prevSampleRef.current = initial;
			setError(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : ERR_NETWORK_STATS);
		}
		setIsLoading(false);

		const id = setInterval(tick, LIVE_INTERVAL_MS);

		return () => {
			mountedRef.current = false;
			clearInterval(id);
		};
	}, []);

	return { speed, interfaceName, isLoading, error };
}
