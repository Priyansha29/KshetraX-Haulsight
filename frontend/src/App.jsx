import { useEffect, useState } from 'react';
import { connectWebSocket, onMessage, disconnectWebSocket } from './api/websocket';
import { useVehicleStore } from './stores/vehicleStore';
import { useAlertStore } from './stores/alertStore';
import { useSystemStore } from './stores/systemStore';
import { useAIStore } from './stores/aiStore';
import { useNodeStore } from './stores/nodeStore';
import { fetchRoadGraph, fetchVehicles, fetchActiveAlerts, fetchHealth, fetchBeacons, fetchVisibility, fetchAIHotspots, fetchProduction, fetchRadarAI, fetchScenarioStatus, fetchNodeHealth } from './api/client';
import { useMotion } from './useMotion';
import Diagnostics from './components/layout/Diagnostics';
import Header from './components/layout/Header';
import MainLayout from './components/layout/MainLayout';
import DriverSafetyDashboard from './components/driver/DriverSafetyDashboard';

export default function App() {
  const [view, setView] = useState('control-room');
  useMotion(view);
  useEffect(() => {
    const { setVehicles } = useVehicleStore.getState();
    const { setActiveAlerts, addAlert, updateAlert, removeAlert } = useAlertStore.getState();
    const { setWsConnected, setHealth, setRadarBeacons, setScenario } = useSystemStore.getState();
    const { setVisibility, setHotspots, setProduction, addRadarClassification, setRadarClassifications } = useAIStore.getState();
    const { setHealth: setNodeHealth, setAnomaly: setNodeAnomaly } = useNodeStore.getState();
    let syncId = 0;

    // Resync all state from REST on (re)connect. One-shot WS events such as
    // `scenario` can be missed if the socket drops/reconnects at that moment,
    // so every connect we re-pull current state to keep the UI in sync.
    const resync = () => {
      const id = ++syncId;
      function sync(load, apply) {
        load().then(data => {
          if (id === syncId) apply(data);
        }).catch(console.warn);
      }
      sync(fetchVehicles, setVehicles);
      sync(fetchActiveAlerts, setActiveAlerts);
      sync(fetchHealth, setHealth);
      sync(fetchRoadGraph, useSystemStore.getState().setRoadGraph);
      sync(fetchBeacons, setRadarBeacons);
      sync(fetchVisibility, setVisibility);
      sync(fetchAIHotspots, setHotspots);
      sync(fetchProduction, setProduction);
      sync(fetchRadarAI, setRadarClassifications);
      sync(fetchScenarioStatus, setScenario);
      sync(fetchNodeHealth, setNodeHealth);
    };

    const unsub = onMessage((msg) => {
      switch (msg.type) {
        case 'vehicle_update':
          setVehicles(msg.data);
          break;
        case 'alert_new':
          addAlert(msg.data);
          break;
        case 'alert_updated':
        case 'alert_update':
          if (Array.isArray(msg.data)) {
            setActiveAlerts(msg.data);
          } else {
            updateAlert(msg.data);
          }
          break;
        case 'alert_resolved':
          removeAlert(msg.data.alert_id);
          break;
        case 'system_health':
          setHealth(msg.data);
          break;
        case 'gateway_status':
          setHealth({ ...useSystemStore.getState().health, gateway_status: msg.data.gateway_status });
          break;
        case 'radar_warning':
          useSystemStore.getState().setWarning(msg.data);
          break;
        case 'scenario':
          useSystemStore.getState().setWarning(null);
          setScenario(msg.data);
          break;
        case 'visibility':
          setVisibility(msg.data);
          break;
        case 'hotspots':
          setHotspots(msg.data);
          break;
        case 'production_forecast':
          setProduction(msg.data);
          break;
        case 'radar_ai':
          addRadarClassification(msg.data);
          break;
        case 'node_health':
          setNodeHealth(msg.data);
          break;
        case 'node_anomaly':
          setNodeAnomaly(msg.data);
          break;
        case 'ws_connected':
          setWsConnected(true);
          resync();
          break;
        case 'ws_disconnected':
          setWsConnected(false);
          break;
      }
    });

    // Keep REST available if the socket cannot open.
    const fallback = setTimeout(() => {
      if (!syncId) resync();
    }, 2000);
    const start = setTimeout(connectWebSocket, 0);

    return () => {
      syncId++;
      clearTimeout(fallback);
      clearTimeout(start);
      unsub();
      disconnectWebSocket();
    };
  }, []);

  return (
    <>
      <Header view={view} setView={setView} />
      <main className="shell" key={view}>
        {view === 'driver' ? <DriverSafetyDashboard /> :
          view === 'diagnostics' ? <Diagnostics /> : <MainLayout setView={setView} />}
      </main>
    </>
  );
}
