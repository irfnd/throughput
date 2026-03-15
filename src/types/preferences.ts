export type TrafficIconType = 'bolt' | 'antenna' | 'globe' | 'signal' | 'link' | 'none';

export type TextPresetType = 'full' | 'compact' | 'download-only' | 'upload-only' | 'combined' | 'minimal' | 'custom';

export type TextDensityType = 'compact' | 'default' | 'detailed';

export interface ThroughputPreferences {
	trafficIcon: TrafficIconType;
	customIcon: string;
	textPreset: TextPresetType;
	customTemplate: string;
	textDensity: TextDensityType;
}
