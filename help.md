# Throughput Setup

## Speed Test (Optional)

The **Network Detail** command includes an on-demand speed test powered by [Speedtest by Ookla](https://www.speedtest.net/apps/cli). This step is optional — the network monitor works without it.

### Install Speedtest CLI

```bash
brew tap teamookla/speedtest
brew update
brew install speedtest --force
```

If you have the unofficial `speedtest-cli` package installed, remove it first:

```bash
brew uninstall speedtest-cli --force
```
