import { Action, ActionPanel, Detail, Icon, getPreferenceValues, openExtensionPreferences } from '@raycast/api';
import { useLiveTraffic } from './hooks/use-live-traffic';
import { useSpeedtest } from './hooks/use-speedtest';
import { NetworkSpeed } from './types/network';
import { TextDensityType, ThroughputPreferences } from './types/preferences';
import { SpeedtestResult } from './types/speedtest';
import { formatBandwidth, formatMenuBarTitle, formatSpeed } from './utils/format';
import { mdError, mdResults, mdRunning, mdWelcome } from './utils/messages';

// ─── Markdown ────────────────────────────────────────────────

function resolveMarkdown(isLoading: boolean, error: string | null, result: SpeedtestResult | null): string {
	if (isLoading) return mdRunning();
	if (error) return mdError(error);
	if (result) return mdResults(result);
	return mdWelcome();
}

function buildLiveSubtitle(speed: NetworkSpeed | null, prefs: ThroughputPreferences): string {
	if (!speed) return 'Live: —';
	const title = formatMenuBarTitle(
		speed.downloadSpeed,
		speed.uploadSpeed,
		prefs.textPreset,
		prefs.textDensity,
		prefs.customTemplate,
	);
	return `Live: ${title}`;
}

// ─── Sub-components ──────────────────────────────────────────

function SpeedMetadata(props: { speed: NetworkSpeed | null; interfaceName: string; density: TextDensityType }) {
	const { speed, interfaceName, density } = props;
	return (
		<>
			<Detail.Metadata.Label title='Interface' text={interfaceName} icon={Icon.Network} />
			<Detail.Metadata.Label
				title='Download'
				text={speed ? formatSpeed(speed.downloadSpeed, density) : '—'}
				icon={Icon.ArrowDown}
			/>
			<Detail.Metadata.Label title='Upload' text={speed ? formatSpeed(speed.uploadSpeed, density) : '—'} icon={Icon.ArrowUp} />
		</>
	);
}

function SpeedtestMetadata(props: { result: SpeedtestResult; lastRunAt: Date | null }) {
	const { result, lastRunAt } = props;
	return (
		<>
			<Detail.Metadata.Label title='Ping' text={`${result.ping.latency.toFixed(1)} ms`} icon={Icon.Clock} />
			<Detail.Metadata.Label title='Jitter' text={`${result.ping.jitter.toFixed(1)} ms`} />
			{result.packetLoss !== undefined && <Detail.Metadata.Label title='Packet Loss' text={`${result.packetLoss.toFixed(1)}%`} />}
			<Detail.Metadata.Separator />
			<Detail.Metadata.Label title='ISP' text={result.isp} icon={Icon.Globe} />
			<Detail.Metadata.Label title='Server' text={result.server.name} icon={Icon.HardDrive} />
			<Detail.Metadata.Label title='Location' text={`${result.server.location}, ${result.server.country}`} />
			<Detail.Metadata.Label title='External IP' text={result.interface.externalIp} />
			<Detail.Metadata.Label title='VPN' text={result.interface.isVpn ? 'Yes' : 'No'} icon={Icon.Lock} />
			<Detail.Metadata.Separator />
			{result.result.url && <Detail.Metadata.Link title='Result URL' text='View on Speedtest.net' target={result.result.url} />}
			{lastRunAt && <Detail.Metadata.Label title='Last Test' text={lastRunAt.toLocaleString()} icon={Icon.Calendar} />}
		</>
	);
}

// ─── Main Command ────────────────────────────────────────────

export default function NetworkDetail() {
	const prefs = getPreferenceValues<ThroughputPreferences>();
	const { speed, interfaceName } = useLiveTraffic();
	const { result, isLoading, error, revalidate, lastRunAt } = useSpeedtest();

	return (
		<Detail
			isLoading={isLoading}
			navigationTitle={buildLiveSubtitle(speed, prefs)}
			markdown={resolveMarkdown(isLoading, error, result)}
			metadata={
				<Detail.Metadata>
					<SpeedMetadata speed={speed} interfaceName={interfaceName} density={prefs.textDensity} />
					<Detail.Metadata.Separator />
					{result ? (
						<SpeedtestMetadata result={result} lastRunAt={lastRunAt} />
					) : (
						<Detail.Metadata.Label title='Speed Test' text='No results yet' />
					)}
				</Detail.Metadata>
			}
			actions={
				<ActionPanel>
					<Action title='Run Speed Test' icon={Icon.Play} onAction={revalidate} />
					{result && (
						<Action.CopyToClipboard
							title='Copy Results'
							content={`Download: ${formatBandwidth(result.download.bandwidth)}\nUpload: ${formatBandwidth(result.upload.bandwidth)}\nPing: ${result.ping.latency.toFixed(1)} ms\nISP: ${result.isp}`}
						/>
					)}
					{result?.interface.externalIp && (
						<Action.CopyToClipboard title='Copy External IP' content={result.interface.externalIp} />
					)}
					{result?.result.url && <Action.OpenInBrowser title='View on Speedtest.net' url={result.result.url} />}
					<Action title='Open Preferences' icon={Icon.Gear} onAction={openExtensionPreferences} />
				</ActionPanel>
			}
		/>
	);
}
