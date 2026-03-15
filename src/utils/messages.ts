import { SpeedtestResult } from '../types/speedtest';
import { formatBandwidth } from './format';

// ─── Error Messages ──────────────────────────────────────────

export const ERR_NETWORK_STATS = 'Failed to read network stats';

export const ERR_SPEEDTEST_PARSE = 'Failed to parse speedtest output';

export const ERR_SPEEDTEST_NOT_INSTALLED = [
	'Speedtest CLI is not installed.',
	'',
	'Install it via Homebrew (https://www.speedtest.net/apps/cli):',
	'  brew tap teamookla/speedtest',
	'  brew update',
	'  brew install speedtest --force',
].join('\n');

// ─── Installation Guide ─────────────────────────────────────

const INSTALL_GUIDE = [
	'### Installation',
	'',
	'Install the official [Speedtest CLI by Ookla](https://www.speedtest.net/apps/cli):',
	'',
	'If you have a conflicting unofficial `speedtest-cli` package, remove it first:',
	'',
	'```bash',
	'brew uninstall speedtest-cli --force',
	'```',
	'',
	'Then install the official Speedtest CLI:',
	'',
	'```bash',
	'brew tap teamookla/speedtest',
	'brew update',
	'brew install speedtest --force',
	'```',
].join('\n');

const INSTALL_QUICK = [
	'### Installation',
	'',
	'```bash',
	'brew tap teamookla/speedtest',
	'brew update',
	'brew install speedtest --force',
	'```',
].join('\n');

// ─── Markdown Builders ──────────────────────────────────────

export function mdWelcome(): string {
	return [
		'## Network Detail',
		'',
		'Press **Enter** or use the action panel to run a speed test.',
		'',
		'This extension uses the official [Speedtest CLI by Ookla](https://www.speedtest.net/apps/cli).',
		'',
		INSTALL_QUICK,
	].join('\n');
}

export function mdRunning(): string {
	return [
		'## Running Speed Test...',
		'',
		'Please wait while the speed test completes.',
		'This usually takes 15–30 seconds.',
	].join('\n');
}

export function mdError(error: string): string {
	const header = `## Speed Test Error\n\n\`\`\`\n${error}\n\`\`\`\n\n`;
	return header + (error.includes('not installed') ? INSTALL_GUIDE : 'Try running the speed test again.');
}

export function mdResults(result: SpeedtestResult): string {
	return [
		'## Speed Test Results',
		'',
		'| Metric | Value |',
		'|--------|-------|',
		`| Download | ${formatBandwidth(result.download.bandwidth)} |`,
		`| Upload | ${formatBandwidth(result.upload.bandwidth)} |`,
		`| Ping | ${result.ping.latency.toFixed(1)} ms |`,
		`| Server | ${result.server.name}, ${result.server.location} |`,
		`| ISP | ${result.isp} |`,
	].join('\n');
}
