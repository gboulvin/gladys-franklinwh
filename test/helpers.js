// Shared fakes: a cloud client that never touches the network.
import { createRuntime } from '../src/runtime.js';

export const STATS = {
  soc: 80,
  mode: 'self_consumption',
  solar_kw: 3.2,
  generator_kw: 0,
  battery_charge_kw: 1.1,
  battery_discharge_kw: 0,
  grid_import_kw: 0,
  grid_export_kw: 0.5,
  home_kw: 1.6,
};

export function fakeRuntime(statsSequence = [STATS], gateways = [{ id: '1001', name: 'aGate' }]) {
  const calls = { stats: 0 };
  const runtime = createRuntime({
    clientFactory: () => ({
      listGateways: async () => gateways,
      getStats: async () => statsSequence[Math.min(calls.stats++, statsSequence.length - 1)],
    }),
  });
  return { runtime, calls };
}
