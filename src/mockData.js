// Mock data for the Modbus dashboard prototype.
// Replace with real backend API calls once the poller service is in place.

const now = Date.now()

const series = (n, base, amp, drift = 0) =>
  Array.from({ length: n }, (_, i) => ({
    t: now - (n - i) * 60_000,
    v: +(base + Math.sin(i / 3) * amp + (Math.random() - 0.5) * amp * 0.3 + i * drift).toFixed(2),
  }))

export const devices = {
  fridges: [
    { id: 'fridge-1', name: 'Walk-in Cooler', unit: '°C', value: 3.2, min: 1, max: 5, history: series(30, 3, 0.6), status: 'ok' },
    { id: 'fridge-2', name: 'Display Fridge A', unit: '°C', value: 4.8, min: 1, max: 5, history: series(30, 4, 0.8), status: 'warn' },
    { id: 'fridge-3', name: 'Freezer 1', unit: '°C', value: -18.4, min: -22, max: -16, history: series(30, -18, 1), status: 'ok' },
  ],
  fuel: [
    { id: 'fuel-diesel', name: 'Diesel Tank', unit: 'L', value: 4280, capacity: 10000, history: series(30, 4300, 5, -0.5), status: 'ok' },
    { id: 'fuel-petrol', name: 'Petrol Tank', unit: 'L', value: 1120, capacity: 8000, history: series(30, 1200, 10, -1), status: 'warn' },
  ],
  solar: [
    { id: 'solar-array', name: 'Roof Array', unit: 'kW', value: 12.4, capacity: 18, history: series(30, 11, 4), status: 'ok', todayKwh: 78.3 },
  ],
  batteries: [
    { id: 'bat-1', name: 'Battery Bank A', unit: '%', value: 82, voltage: 51.6, history: series(30, 80, 5), status: 'ok' },
    { id: 'bat-2', name: 'Battery Bank B', unit: '%', value: 41, voltage: 49.1, history: series(30, 45, 4, -0.2), status: 'warn' },
  ],
  cameras: [
    { id: 'cam-1', name: 'Forecourt', online: true, lastEvent: '2m ago: motion', snapshot: null },
    { id: 'cam-2', name: 'Loading Bay', online: true, lastEvent: '14m ago: motion', snapshot: null },
    { id: 'cam-3', name: 'Cool Room', online: false, lastEvent: 'offline 1h', snapshot: null },
    { id: 'cam-4', name: 'Office', online: true, lastEvent: 'idle', snapshot: null },
  ],
}

export const alerts = [
  { id: 1, sev: 'warn', source: 'Display Fridge A', msg: 'Temperature 4.8°C approaching upper limit', at: '3m ago' },
  { id: 2, sev: 'warn', source: 'Petrol Tank', msg: 'Level 14% — schedule refill', at: '22m ago' },
  { id: 3, sev: 'warn', source: 'Battery Bank B', msg: 'SOC 41% during daylight — check charge controller', at: '41m ago' },
  { id: 4, sev: 'crit', source: 'Cool Room Camera', msg: 'Offline for 1h', at: '1h ago' },
]
