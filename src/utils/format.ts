import { TextDensityType, TextPresetType } from '../types/preferences';

const BASE = 1024;
const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
const COMPACT_UNITS = ['B', 'K', 'M', 'G', 'T'];

function decompose(bytes: number): { value: number; unit: number } {
	if (bytes <= 0) return { value: 0, unit: 0 };
	const unit = Math.min(Math.floor(Math.log(bytes) / Math.log(BASE)), UNITS.length - 1);
	return { value: bytes / Math.pow(BASE, unit), unit };
}

export function formatBytes(bytes: number, decimals = 2): string {
	const { value, unit } = decompose(bytes);
	return `${value.toFixed(decimals)} ${UNITS[unit]}`;
}

export function formatSpeed(bytesPerSec: number, density: TextDensityType = 'default'): string {
	const { value, unit } = decompose(bytesPerSec);
	const decimals = density === 'compact' ? 0 : density === 'detailed' ? 2 : 1;
	return `${value.toFixed(decimals)} ${UNITS[unit]}/s`;
}

export function formatCompactSpeed(bytesPerSec: number): string {
	const { value, unit } = decompose(bytesPerSec);
	return `${value.toFixed(1)}${COMPACT_UNITS[unit]}`;
}

export function formatBandwidth(bytesPerSec: number): string {
	const mbps = (bytesPerSec * 8) / 1_000_000;
	return `${mbps.toFixed(2)} Mbps`;
}

export function parseTemplate(template: string, download: number, upload: number, density: TextDensityType = 'default'): string {
	return template
		.replace(/\{down\}/g, formatSpeed(download, density))
		.replace(/\{up\}/g, formatSpeed(upload, density))
		.replace(/\{total\}/g, formatSpeed(download + upload, density))
		.replace(/\{down_icon\}/g, '↓')
		.replace(/\{up_icon\}/g, '↑');
}

export function formatMenuBarTitle(
	download: number,
	upload: number,
	preset: TextPresetType,
	density: TextDensityType,
	customTemplate?: string,
): string {
	const speed = (v: number) => formatSpeed(v, density);
	const minimal = (v: number) => decompose(v).value.toFixed(1);

	switch (preset) {
		case 'full':
			return `↓ ${speed(download)} ↑ ${speed(upload)}`;
		case 'compact':
			return `↓${formatCompactSpeed(download)} ↑${formatCompactSpeed(upload)}`;
		case 'download-only':
			return `↓ ${speed(download)}`;
		case 'upload-only':
			return `↑ ${speed(upload)}`;
		case 'combined':
			return speed(download + upload);
		case 'minimal':
			return `${minimal(download)}/${minimal(upload)}`;
		case 'custom':
			return customTemplate
				? parseTemplate(customTemplate, download, upload, density)
				: `↓ ${speed(download)} ↑ ${speed(upload)}`;
		default:
			return `↓ ${speed(download)} ↑ ${speed(upload)}`;
	}
}
