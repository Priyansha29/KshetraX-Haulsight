import { useState } from 'react';
import { useVehicleStore } from '../../stores/vehicleStore';
import { useAlertStore } from '../../stores/alertStore';
import MineMap from '../map/MineMap';
import { useSystemStore } from '../../stores/systemStore';
import { ShieldCheck, TriangleAlert } from 'lucide-react';

import { assessProximity } from './proximity';

function formatDistance(distanceMeters) {
  return distanceMeters < 1000
    ? `${Math.round(distanceMeters)} m`
    : `${(distanceMeters / 1000).toFixed(1)} km`;
}

export default function DriverSafetyDashboard() {
  const vehicles = useVehicleStore((state) => state.vehicles);
  const activeAlerts = useAlertStore((state) => state.activeAlerts);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');

  const connected = useSystemStore(s => s.wsConnected);
  const selectedVehicle = selectedVehicleId
    ? vehicles.find(vehicle => vehicle.vehicle_id === selectedVehicleId)
    : vehicles[0];
  const { status, activeAlert, otherVehicleId, direction, distanceMeters, driverFocusSegmentIds } =
    assessProximity(selectedVehicle, vehicles, activeAlerts, connected);

  return (
    <>
      <div className="page-head" data-enter>
        <div className="title"><h1>Driver view</h1><span className="mode">Simulation</span></div>
        <label className="actions">My vehicle
          <select className="btn" value={selectedVehicleId || selectedVehicle?.vehicle_id || ''}
            onChange={event => setSelectedVehicleId(event.target.value)} disabled={!vehicles.length}>
            {!selectedVehicle && <option value={selectedVehicleId}>{selectedVehicleId || 'Waiting for data'}</option>}
            {vehicles.map(v => <option key={v.vehicle_id} value={v.vehicle_id}>{v.vehicle_id}</option>)}
          </select>
        </label>
      </div>
      <div role="status" className={`panel driver-status ${status === 'SAFE' ? 'green' : status === 'CRITICAL' ? 'red' : 'amber'}`}>
        {status === 'SAFE' ? <ShieldCheck /> : <TriangleAlert />} <b>{status}</b>
        {status === 'UNAVAILABLE' ? 'Current vehicle position unavailable' : otherVehicleId ?
          `${otherVehicleId} · ${formatDistance(distanceMeters)} · ${direction || 'Direction unavailable'}` :
          'No nearby vehicle detected within 20 m'}
        {status === 'CRITICAL' && ' · Immediate collision risk — reduce speed'}
        {status === 'WARNING' && ' · Maintain safe separation'}
      </div>
      {activeAlert && <div className="notice" role="alert">{activeAlert.reason}</div>}
      <section className="panel map-panel driver-map" aria-label="Mine map" data-enter>
        <MineMap
          myVehicleId={selectedVehicle?.vehicle_id}
          conflictVehicleId={otherVehicleId}
          conflictSeverity={status}
          highlightSegmentIds={driverFocusSegmentIds}
        />
      </section>
    </>
  );
}
