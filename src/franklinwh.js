// -----------------------------------------------------------------------------
// FranklinWH cloud client (the same cloud API the FranklinWH mobile app and the
// Home Assistant integration use). Cloud only: the aGate has no documented
// local API. `fetch` is injectable so the tests never touch the network.
// -----------------------------------------------------------------------------

import { createHash } from 'node:crypto';

const BASE_URL = 'https://energy.franklinwh.com/hes-gateway/terminal/';
const REQUEST_TIMEOUT_MS = 20_000;
const CODE_OK = 200;
const CODE_TOKEN_EXPIRED = 401;

// `currentWorkMode` of the cloud answer -> stable mode keys (used by the
// manifest trigger options, so never rename them).
export const WORK_MODES = {
  1: 'time_of_use',
  2: 'self_consumption',
  3: 'emergency_backup',
};

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

/**
 * Turn the cloud `getDeviceCompositeInfo` result into flat, signed-free values
 * (kW and %). The cloud reports the battery power negative while charging and
 * the grid power negative while exporting: split them in two positive values.
 */
export function normalizeStats(result = {}) {
  const runtime = result.runtimeData ?? {};
  const battery = num(runtime.p_fhp);
  const grid = num(runtime.p_uti);
  return {
    soc: Math.min(100, Math.max(0, num(runtime.soc))),
    mode: WORK_MODES[result.currentWorkMode] ?? 'unknown',
    solar_kw: Math.max(0, num(runtime.p_sun)),
    generator_kw: Math.max(0, num(runtime.p_gen)),
    battery_charge_kw: Math.max(0, -battery),
    battery_discharge_kw: Math.max(0, battery),
    grid_import_kw: Math.max(0, grid),
    grid_export_kw: Math.max(0, -grid),
    home_kw: Math.max(0, num(runtime.p_load)),
  };
}

export function createFranklinClient({ email, password, fetchImpl = fetch }) {
  let token = null;

  async function request(path, { method = 'GET', form, query, auth = true } = {}) {
    const url = new URL(path, BASE_URL);
    for (const [key, value] of Object.entries(query ?? {})) {
      url.searchParams.set(key, value);
    }
    const headers = {};
    if (auth) {
      headers.loginToken = token;
    }
    let body;
    if (form) {
      body = new URLSearchParams(form);
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    const response = await fetchImpl(url, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`FranklinWH cloud answered HTTP ${response.status}`);
    }
    return response.json();
  }

  async function login() {
    // The cloud expects the MD5 of the password (never logged or stored).
    const answer = await request('initialize/appUserOrInstallerLogin', {
      method: 'POST',
      auth: false,
      form: {
        account: email,
        password: createHash('md5').update(password).digest('hex'),
        lang: 'en_US',
        type: 1,
      },
    });
    if (answer.code !== CODE_OK || !answer.result?.token) {
      throw new Error('FranklinWH login refused: check the e-mail and the password');
    }
    token = answer.result.token;
  }

  // Run an authenticated call, logging in first and once more when the token
  // has expired.
  async function authenticated(path, options) {
    if (!token) {
      await login();
    }
    let answer = await request(path, options);
    if (answer.code === CODE_TOKEN_EXPIRED) {
      await login();
      answer = await request(path, options);
    }
    if (answer.code !== CODE_OK) {
      throw new Error(`FranklinWH cloud error ${answer.code}`);
    }
    return answer.result;
  }

  return {
    login,
    /** The gateways (aGate) of the account: `[{ id, name }]`. */
    async listGateways() {
      const result = await authenticated('getHomeGatewayList');
      return (Array.isArray(result) ? result : []).map((gateway) => ({
        id: String(gateway.id),
        name: gateway.name ? String(gateway.name) : `aGate ${gateway.id}`,
      }));
    },
    /** Live values of one gateway, see normalizeStats. */
    async getStats(gatewayId) {
      const result = await authenticated('getDeviceCompositeInfo', {
        query: { gatewayId, refreshMenu: 'true', lang: 'en_US' },
      });
      return normalizeStats(result);
    },
  };
}
