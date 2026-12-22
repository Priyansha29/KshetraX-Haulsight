import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ChevronRight, Search, X, Truck } from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicleStore';
import { useSystemStore } from '../../stores/systemStore';
import VehicleIcon from '../ui/VehicleIcon';

export default function VehicleList({ selected, select }) {
  const vehicles = useVehicleStore(s => s.vehicles);
  const connected = useSystemStore(s => s.wsConnected);
  const [query, setQuery] = useState('');
  const details = useRef(null);
  useLayoutEffect(() => {
    const target = details.current;
    if (!target) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(target, { y: -5, opacity: 0, duration: 0.24, clearProps: 'transform,opacity' });
    });
    const list = target.closest('.fleet-body');
    const overflow = target.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom;
    if (overflow > 0) list.scrollTop += overflow;
    if (target.parentElement.offsetTop < list.scrollTop) list.scrollTop = target.parentElement.offsetTop;
    return () => media.revert();
  }, [selected]);
  const filtered = vehicles.filter(v => `${v.vehicle_id} ${v.vehicle_type}`.toLowerCase().includes(query.toLowerCase().trim()));
  return (
    <section className="panel fleet" data-enter>
      <div className="panel-head">
        <h2><Truck />Fleet status <span className="count">{vehicles.length}</span></h2>
        <span className="muted">{connected ? vehicles.filter(v => v.state === 'LIVE').length + ' live' : 'Disconnected'}</span>
      </div>
      <div className="search">
        <Search size={16} />
        <input aria-label="Search vehicles" placeholder="Search by ID or type" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}
      </div>
      <div className="fleet-body">
        {filtered.map(v => {
          const expanded = selected === v.vehicle_id;
          const status = !connected ? 'OFFLINE' : v.state !== 'LIVE' ? v.state : v.risk_level === 'SAFE' ? 'LIVE' : v.risk_level;
          const color = status === 'LIVE' ? 'green' : ['OFFLINE','CRITICAL'].includes(status) ? 'red' : 'amber';
          return (
            <div key={v.vehicle_id} className="vehicle">
              <button aria-expanded={expanded} onClick={() => select(expanded ? null : v.vehicle_id)}>
                <VehicleIcon type={v.vehicle_type} />
                <span className="vehicle-name">{v.vehicle_id}<small>{v.vehicle_type?.replaceAll('_',' ')}</small></span>
                <span className="speed">{v.speed?.toFixed(1) ?? '—'}<small>km/h</small></span>
                <span className={`state ${color}`}><i className="dot" />{status?.toLowerCase()}</span>
                <ChevronRight size={15} />
              </button>
              {expanded && <div ref={details} className="vehicle-info">
                <div>GPS <b>{v.gps_quality}</b> · Segment <b>{v.current_segment || '—'}</b></div>
                <div>Risk <b>{connected ? v.risk_level : 'Unknown'}</b> · {v.is_equipped ? 'Equipped' : 'Radar only'}</div>
                {v.risk_reason && <p className="amber">{v.risk_reason}</p>}
              </div>}
            </div>
          );
        })}
        {!filtered.length && <div className="empty">{query ? 'No matching vehicles' : 'Waiting for vehicle data'}</div>}
      </div>
    </section>
  );
}
