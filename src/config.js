// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. Defaults MUST stay consistent with the manifest `default`s.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // Empty = every gateway of the account.
  gateway_id: '',
  // Battery level (%) under which the `battery_low` scene trigger fires.
  low_battery_threshold: 20,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults and force the types (a form may
 * deliver strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const text = (value) => (value === undefined || value === null ? '' : String(value).trim());
  const number = (value, fallback) =>
    value === undefined || value === null || value === '' || !Number.isFinite(Number(value))
      ? fallback
      : Number(value);
  return {
    email: text(raw.email),
    // Passwords are taken verbatim: no trimming.
    password: raw.password === undefined || raw.password === null ? '' : String(raw.password),
    gateway_id: text(raw.gateway_id),
    low_battery_threshold: number(raw.low_battery_threshold, DEFAULT_CONFIG.low_battery_threshold),
    poll_frequency: number(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}

export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}
