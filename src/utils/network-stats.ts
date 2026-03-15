import { execFileSync } from 'child_process';
import { InterfaceStats, NetworkSample, NetworkSpeed } from '../types/network';

const ROUTE_BIN = '/sbin/route';
const NETSTAT_BIN = '/usr/sbin/netstat';
const EXEC_OPTS = { encoding: 'utf-8' as const, stdio: ['pipe', 'pipe', 'pipe'] as ['pipe', 'pipe', 'pipe'] };

function zeroSpeed(timestamp: number): NetworkSpeed {
	return { downloadSpeed: 0, uploadSpeed: 0, timestamp };
}

export function getActiveInterface(): string {
	try {
		const output = execFileSync(ROUTE_BIN, ['-n', 'get', 'default'], EXEC_OPTS);
		return output.match(/interface:\s*(\S+)/)?.[1] ?? 'en0';
	} catch {
		return 'en0';
	}
}

export function getInterfaceStats(ifName: string): InterfaceStats {
	try {
		const output = execFileSync(NETSTAT_BIN, ['-I', ifName, '-b'], EXEC_OPTS);
		const linkRow = output
			.trim()
			.split('\n')
			.find((line) => line.includes('<Link#'));

		if (linkRow) {
			const cols = linkRow.trim().split(/\s+/);
			return { name: ifName, bytesIn: parseInt(cols[6], 10) || 0, bytesOut: parseInt(cols[9], 10) || 0 };
		}

		return { name: ifName, bytesIn: 0, bytesOut: 0 };
	} catch {
		return { name: ifName, bytesIn: 0, bytesOut: 0 };
	}
}

export function getNetworkSample(): NetworkSample {
	const interfaceName = getActiveInterface();
	const { bytesIn, bytesOut } = getInterfaceStats(interfaceName);
	return { bytesIn, bytesOut, timestamp: Date.now(), interfaceName };
}

export function calculateSpeed(prev: NetworkSample, curr: NetworkSample): NetworkSpeed {
	const timeDelta = (curr.timestamp - prev.timestamp) / 1000;

	if (timeDelta <= 0 || prev.interfaceName !== curr.interfaceName) {
		return zeroSpeed(curr.timestamp);
	}

	return {
		downloadSpeed: Math.max(0, curr.bytesIn - prev.bytesIn) / timeDelta,
		uploadSpeed: Math.max(0, curr.bytesOut - prev.bytesOut) / timeDelta,
		timestamp: curr.timestamp,
	};
}
