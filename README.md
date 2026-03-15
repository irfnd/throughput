# Throughput

A highly customizable, real-time network speed monitor for the macOS menu bar. Throughput delivers accurate bandwidth readings with automatic background refresh, giving you an always-visible picture of your network activity.

## Features

- **Menu Bar Speed Display** — Live download and upload speeds directly in your macOS menu bar, refreshed every 10 seconds
- **On-Demand Speed Test** — Run a full speed test powered by [Speedtest by Ookla](https://www.speedtest.net/apps/cli) with detailed results including ping, jitter, packet loss, ISP, and server information
- **Customizable Icons** — Choose from predefined icons (⚡ Bolt, 📡 Antenna, 🌐 Globe, 📶 Signal, 🔗 Link) or set your own emoji/character
- **Flexible Text Formats** — Select from 7 display presets (Full, Compact, Download Only, Upload Only, Combined, Minimal, Custom Template)
- **Custom Templates** — Define your own format using placeholders: `{down}`, `{up}`, `{total}`, `{down_icon}`, `{up_icon}`
- **Text Density Control** — Adjust decimal precision between Compact, Default, and Detailed levels
- **Zero Dependencies** — Network stats are read directly from macOS system utilities (`netstat`, `route`) with no additional software required

## Commands

| Command | Description | Mode |
|---------|-------------|------|
| **Network Monitor** | Real-time speed display in the menu bar | Menu Bar |
| **Network Detail** | Detailed network info with Speedtest integration | View |

## Preferences

| Preference | Description | Default |
|------------|-------------|---------|
| Traffic Icon | Predefined icon shown in the menu bar | ⚡ Bolt |
| Custom Icon | Any emoji or character to override the predefined icon | — |
| Text Preset | Speed display format in the menu bar | Full |
| Custom Template | Custom format using `{down}`, `{up}`, `{total}` placeholders | — |
| Text Density | Controls decimal precision (Compact: 0, Default: 1, Detailed: 2) | Default |

## Speed Test Setup

The speed test feature requires the official Speedtest CLI by Ookla. Install it via Homebrew:

```bash
brew tap teamookla/speedtest
brew update
brew install speedtest --force
```

> If you have the unofficial `speedtest-cli` package installed, remove it first with `brew uninstall speedtest-cli --force`.

The extension works fully without Speedtest CLI — only the speed test feature requires it.

## How It Works

Throughput measures network traffic by reading cumulative byte counters from `netstat -ib` and computing the delta between samples. Each background refresh cycle (every 10 seconds):

1. Reads the active network interface via `/sbin/route`
2. Captures current byte counters via `/usr/sbin/netstat`
3. Compares against the previously cached sample
4. Computes download and upload speeds from the delta

Samples are persisted using Raycast's `Cache` API to maintain accuracy across background refresh cycles.

## License

MIT
