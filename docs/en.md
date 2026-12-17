# FranklinWH

Gladys integration for FranklinWH home batteries (aGate): charge level, solar, grid and home power, read from the FranklinWH cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **FranklinWH** and click **Install**.
3. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the e-mail and password of your FranklinWH mobile app account, then save. Use **Test the connection** to check them. Optional: a gateway id (empty = all gateways), the low battery threshold (default 20 %) and the refresh interval (default 300 s, minimum 60 s). Access is **cloud only**: the aGate has no local API.

## Usage

Open the **Discovery** tab and add the gateway. Each aGate has these sensors: battery level (%), battery charge and discharge power, solar production, grid import and export, and home consumption (kW).

## Scenes and dashboards

**Triggers**: _Battery low_ (the level falls to the configured threshold, once) and _Work mode changed_ (time of use, self-consumption, emergency backup). **Action**: _Refresh battery data_ reads the cloud now and returns the level, mode, home and solar power. **Widget**: _Battery status_ shows the level, home and solar power live, the work mode and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-franklinwh/issues). Your password is only sent to the FranklinWH cloud and is never written to the logs.
