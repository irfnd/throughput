export interface InterfaceStats {
	name: string;
	bytesIn: number;
	bytesOut: number;
}

export interface NetworkSample {
	bytesIn: number;
	bytesOut: number;
	timestamp: number;
	interfaceName: string;
}

export interface NetworkSpeed {
	downloadSpeed: number;
	uploadSpeed: number;
	timestamp: number;
}
