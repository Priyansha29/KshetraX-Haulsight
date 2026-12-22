const defaultBase = import.meta.env.DEV ? '' : 'https://kshetrax.onrender.com';
const base = (import.meta.env.VITE_API_BASE_URL ?? defaultBase).replace(/\/$/, '');
export const socketUrl = new URL(`${base}/ws`, window.location.origin);
socketUrl.protocol = socketUrl.protocol === 'https:' ? 'wss:' : 'ws:';

async function request(path, method = 'GET') {
  const response = await fetch(`${base}/api/v1/${path}`, { method, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const data = await response.json();
  if (data?.error) throw new Error(data.error);
  return data;
}

export const fetchVehicles = () => request('vehicles');
export const fetchRoadGraph = () => request('roads');
export const fetchActiveAlerts = () => request('alerts');
export const fetchAlertHistory = (limit = 50) => request(`alerts/history?limit=${limit}`);
export const fetchBeacons = () => request('radar/beacons');
export const fetchHealth = () => request('health');
export const acknowledgeAlert = (id) => request(`alerts/${encodeURIComponent(id)}/acknowledge`, 'PUT');
export const runScenario = (name) => request(`scenario/${encodeURIComponent(name)}`, 'POST');
export const fetchScenarioStatus = () => request('scenario/status');
export const fetchVisibility = () => request('ai/visibility');
export const fetchAIHotspots = () => request('ai/hotspots');
export const fetchProduction = () => request('ai/production');
export const fetchRadarAI = () => request('ai/radar');
export const fetchNodeHealth = () => request('nodes/health');
