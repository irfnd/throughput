import { Icon, LaunchType, MenuBarExtra, getPreferenceValues, launchCommand, openExtensionPreferences } from '@raycast/api';
import { useNetworkTraffic } from './hooks/use-network-traffic';
import { ThroughputPreferences } from './types/preferences';
import { ICON_MAP } from './utils/constants';
import { formatMenuBarTitle, formatSpeed } from './utils/format';

function resolveIconPrefix({ customIcon, trafficIcon }: ThroughputPreferences): string {
	if (customIcon?.trim()) return customIcon.trim();
	return ICON_MAP[trafficIcon] ?? '';
}

function buildTitle(prefs: ThroughputPreferences, speedText: string): string {
	const prefix = resolveIconPrefix(prefs);
	return prefix ? `${prefix} ${speedText}` : speedText;
}

export default function NetworkMonitor() {
	const prefs = getPreferenceValues<ThroughputPreferences>();
	const { speed, isLoading, interfaceName } = useNetworkTraffic();
	const speedText = speed
		? formatMenuBarTitle(speed.downloadSpeed, speed.uploadSpeed, prefs.textPreset, prefs.textDensity, prefs.customTemplate)
		: '---';

	return (
		<MenuBarExtra title={buildTitle(prefs, speedText)} tooltip='Throughput' isLoading={isLoading}>
			<MenuBarExtra.Section title='Current Speed'>
				<MenuBarExtra.Item
					icon={Icon.ArrowDown}
					title={`Download: ${speed ? formatSpeed(speed.downloadSpeed, prefs.textDensity) : '—'}`}
				/>
				<MenuBarExtra.Item
					icon={Icon.ArrowUp}
					title={`Upload: ${speed ? formatSpeed(speed.uploadSpeed, prefs.textDensity) : '—'}`}
				/>
			</MenuBarExtra.Section>
			<MenuBarExtra.Section title='Network'>
				<MenuBarExtra.Item icon={Icon.Network} title={`Interface: ${interfaceName}`} />
			</MenuBarExtra.Section>
			<MenuBarExtra.Section>
				<MenuBarExtra.Item
					title='Run Speed Test...'
					onAction={() => launchCommand({ name: 'network-detail', type: LaunchType.UserInitiated })}
				/>
				<MenuBarExtra.Item title='Preferences...' onAction={openExtensionPreferences} />
			</MenuBarExtra.Section>
		</MenuBarExtra>
	);
}
