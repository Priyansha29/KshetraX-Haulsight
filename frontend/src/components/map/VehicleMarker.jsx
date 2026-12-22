import { useLayoutEffect, useMemo, useRef } from 'react';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import { divIcon } from 'leaflet';
import { gsap } from 'gsap';

export default function VehicleMarker({ vehicle, mine, selected, conflict, onSelect, labelSide, connected }) {
  const marker = useRef(null);
  const { vehicle_id: id, state, heading, latitude, longitude, risk_level: risk } = vehicle;
  const stale = !connected || !['LIVE', 'DEGRADED'].includes(state);
  const color = stale ? '#a1a6ae' : [risk, conflict].includes('CRITICAL') ? '#ff6262' :
    [risk, conflict].some(r => r && r !== 'SAFE') ? '#ff8f41' : mine ? '#78ccff' : '#ffca46';
  const icon = useMemo(() => divIcon({
    className: 'vehicle-pin',
    iconSize: [28, 28],
    popupAnchor: [0, -18],
    html: `<span style="background:${color};transform:rotate(${Number(heading) || 0}deg)">
      <svg width="19" height="19" viewBox="0 0 20 20"><path d="M10 1 18 18 10 14 2 18Z" fill="#17191b"/></svg></span>`,
  }), [color, heading]);

  useLayoutEffect(() => {
    const element = marker.current.getElement();
    if (!element || !(selected || mine)) return;
    element.classList.add('focused');
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(element, { outlineOffset: 22, duration: 0.48, ease: 'power3.out' });
    });
    return () => {
      element.classList.remove('focused');
      media.revert();
    };
  }, [selected, mine, icon]);

  return (
    <Marker ref={marker} icon={icon} position={[latitude, longitude]} title={id}
      zIndexOffset={selected || mine ? 1000 : 0}
      eventHandlers={{ click: () => onSelect?.(id) }}>
      <Tooltip permanent direction={labelSide} offset={[0, labelSide === 'top' ? -12 : 12]}
        opacity={1} className="id-label">
        {mine ? 'YOU · ' : ''}{vehicle.is_equipped === false ? 'Radar only' : id}
      </Tooltip>
      <Popup>
        <b>{id} · {vehicle.vehicle_type}</b>
        <p>{connected ? state : 'Disconnected'} · {vehicle.speed?.toFixed(1)} km/h · GPS {vehicle.gps_quality}</p>
        <p>{vehicle.current_segment || 'Off route'} · Risk {stale ? 'unknown' : conflict || risk}</p>
        {vehicle.risk_reason && <p>{vehicle.risk_reason}</p>}
      </Popup>
    </Marker>
  );
}
