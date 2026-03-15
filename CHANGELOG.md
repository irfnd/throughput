# Throughput Changelog

## [1.0.0] - Initial Release

### Added

- **Network Monitor** command — real-time download and upload speed display in the macOS menu bar with 10-second background refresh
- **Network Detail** command — detailed network information view with integrated Speedtest by Ookla support
- **Speed Test integration** — on-demand speed test with full results: download, upload, ping, jitter, packet loss, ISP, server, external IP, and VPN status
- **Configurable traffic icons** — 5 predefined icons (⚡ Bolt, 📡 Antenna, 🌐 Globe, 📶 Signal, 🔗 Link) plus custom emoji/character support
- **7 text presets** — Full, Compact, Download Only, Upload Only, Combined, Minimal, and Custom Template
- **Custom template support** — user-defined format with `{down}`, `{up}`, `{total}`, `{down_icon}`, `{up_icon}` placeholders
- **Text density control** — adjustable decimal precision across Compact (0), Default (1), and Detailed (2) levels
- **Automatic interface detection** — resolves active network interface via `route` and reads byte counters via `netstat`
- **Cross-cycle persistence** — network samples cached using Raycast's `Cache` API for accurate delta calculations across background refresh cycles
- **Speedtest CLI auto-detection** — resolves binary path from standard Homebrew locations (`/opt/homebrew/bin`, `/usr/local/bin`) with clear installation guidance when not found
