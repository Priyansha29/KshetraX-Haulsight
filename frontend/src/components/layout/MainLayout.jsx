import { useState } from 'react';
import { Eye, Radio, TriangleAlert, Truck } from 'lucide-react';
import MineMap from '../map/MineMap';
import VehicleList from '../panels/VehicleList';
import AlertPanel from '../panels/AlertPanel';
import SystemHealth from '../panels/SystemHealth';
import Scenarios from './Scenarios';
import { useAIStore } from '../../stores/aiStore';
import { useSystemStore } from '../../stores/systemStore';
import { useVehicleStore } from '../../stores/vehicleStore';
import { useAlertStore } from '../../stores/alertStore';

function Metrics() {
  const vehicles = useVehicleStore(s => s.vehicles);
  const alerts = useAlertStore(s => s.activeAlerts);
  const connected = useSystemStore(s => s.wsConnected);
  const beacons = useSystemStore(s => s.health.radar_beacons_online);
  const visibility = useAIStore(s => s.visibility);
  const fog = visibility.fog_severity;
  const live = vehicles.filter(v => v.state === 'LIVE').length;
  const critical = alerts.some(a => a.severity === 'CRITICAL');
  const items = [
    [Truck, 'Tracked vehicles', vehicles.length, live + ' live', live === vehicles.length ? 'green' : 'amber'],
    [TriangleAlert, 'Active alerts', alerts.length, critical ? 'Critical' : alerts.length ? 'Review' : '', critical ? 'red' : alerts.length ? 'amber' : 'muted'],
    [Radio, 'Radar beacons', beacons, 'online', 'muted'],
    [Eye, 'Visibility', visibility.estimated_visibility_m == null ? '—' : Math.round(visibility.estimated_visibility_m) + ' m',
      fog === 'NONE' ? 'Clear' : fog === 'UNKNOWN' ? '' : fog.toLowerCase() + ' fog', fog === 'NONE' ? 'green' : 'amber'],
  ];
  return (
    <section className="panel metrics" aria-label="Site readings" data-enter>
      {items.map(([Icon, label, value, detail, color]) => (
        <div key={label} className="metric">
          <Icon size={22} strokeWidth={1.7} />
          <div>
            <div>{label}</div>
            <div className="reading"><strong>{connected ? value : '—'}</strong>
              {label === 'Active alerts' && connected && alerts.length > 0 ?
                <a className={color} href="#alerts">{detail} ↓</a> :
                connected && <span className={color}>{detail}</span>}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function MainLayout({ setView }) {
  const [selected, select] = useState(null);
  return (
    <>
      <Scenarios />
      <Metrics />
      <div className="overview">
        <section className="panel map-panel" aria-label="Mine map" data-enter>
          <MineMap selectedId={selected} onSelect={select} />
        </section>
        <VehicleList selected={selected} select={select} />
        <AlertPanel />
        <SystemHealth onDetails={() => setView('diagnostics')} />
      </div>
    </>
  );
}
