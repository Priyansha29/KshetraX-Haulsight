import { Fragment, useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import { Layers, Maximize, Minimize, LocateFixed, Minus, Plus, ChevronDown, X } from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicleStore';
import { useSystemStore } from '../../stores/systemStore';
import { useNodeStore } from '../../stores/nodeStore';
import VehicleMarker from './VehicleMarker';
import HotspotLayer from './HotspotLayer';
import 'leaflet/dist/leaflet.css';

const center = [22.25375, 85.836];
const position = point => [point.latitude, point.longitude];

function fitSite(map, nodes) {
  if (!nodes.length) return;
  const pad = map.getSize().x < 520 ? 48 : 60;
  map.fitBounds(nodes.map(position), { padding: [pad, pad], animate: false });
}

function MapTools({ nodes, terrain, setTerrain, wrapper, selectedId }) {
  const map = useMap();
  const [expanded, setExpanded] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const resize = new ResizeObserver(() => {
      map.invalidateSize();
      fitSite(map, nodes);
    });
    resize.observe(map.getContainer());
    const change = () => setExpanded(document.fullscreenElement === wrapper.current);
    document.addEventListener('fullscreenchange', change);
    return () => {
      resize.disconnect();
      document.removeEventListener('fullscreenchange', change);
    };
  }, [map, nodes, wrapper]);

  useEffect(() => {
    const vehicle = useVehicleStore.getState().vehicles.find(v => v.vehicle_id === selectedId);
    if (vehicle && vehicle.latitude && vehicle.longitude) {
      map.panInside(position(vehicle), { padding: [65, 65], animate: !matchMedia('(prefers-reduced-motion: reduce)').matches });
    }
  }, [selectedId, map]);

  return (
    <div className="map-tools" onDoubleClick={e => e.stopPropagation()}>
      <div className="layers">
        <button className="btn" onClick={() => setMenu(!menu)} aria-expanded={menu}>
          <Layers size={16} />Mine map <ChevronDown size={14} />
        </button>
        {menu && <div className="layer-menu">
          {[true, false].map(value => <button key={String(value)} aria-pressed={terrain === value}
            onClick={() => { setTerrain(value); setMenu(false); }}>
            {value ? 'Illustrative terrain' : 'OpenStreetMap'}
          </button>)}
        </div>}
      </div>
      {document.fullscreenEnabled && <button className="icon-btn expand" aria-label={expanded ? 'Exit full screen' : 'Full screen'}
        onClick={() => expanded ? document.exitFullscreen() : wrapper.current.requestFullscreen()}>
        {expanded ? <Minimize /> : <Maximize />}
      </button>}
      <div className="map-zoom">
        <button className="icon-btn" aria-label="Fit mine to view" onClick={() => fitSite(map, nodes)}><LocateFixed /></button>
        <button className="icon-btn" aria-label="Zoom in" onClick={() => map.zoomIn()}><Plus /></button>
        <button className="icon-btn" aria-label="Zoom out" onClick={() => map.zoomOut()}><Minus /></button>
      </div>
      <div className="map-caption">{terrain ? 'Illustrative terrain' :
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}
      </div>
    </div>
  );
}

function Road({ segment: seg, highlighted }) {
  const points = [[seg.start_lat, seg.start_lon], [seg.end_lat, seg.end_lon]];
  return (
    <>
      <Polyline positions={points} interactive={false} pathOptions={{ color: '#151717', weight: 7, opacity: 0.8 }} />
      <Polyline positions={points} pathOptions={{
        weight: highlighted ? 5 : 3,
        color: !seg.is_active ? '#838a8f' : highlighted ? '#75cbff' : seg.blind_corner ? '#ff8840' : '#ffcc57',
        dashArray: seg.blind_corner ? '6 6' : null,
      }}>
        <Popup>
          <b>{seg.segment_id} {seg.blind_corner && '· Blind corner'}</b>
          <p>Speed limit {seg.speed_limit} km/h</p>
          <p>Width {seg.width} m · Gradient {seg.gradient}%</p>
        </Popup>
      </Polyline>
    </>
  );
}

export default function MineMap({ selectedId, onSelect, myVehicleId, conflictVehicleId, conflictSeverity, highlightSegmentIds = [] }) {
  const wrapper = useRef(null);
  const [terrain, setTerrain] = useState(true);
  const { nodes, segments } = useSystemStore(s => s.roadGraph);
  const vehicles = useVehicleStore(s => s.vehicles);
  const connected = useSystemStore(s => s.wsConnected);
  const beacons = useSystemStore(s => s.radarBeacons);
  const health = useNodeStore(s => s.nodeHealth);

  return (
    <div className="map-wrapper" ref={wrapper}>
      <MapContainer center={center} zoomAnimation={!matchMedia('(prefers-reduced-motion: reduce)').matches} zoom={15} zoomSnap={0.1} zoomControl={false} attributionControl={false}
        scrollWheelZoom={false} className={terrain ? 'terrain' : 'street'} minZoom={12} maxZoom={19}>
        {!terrain && <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />}
        {segments.map(seg => <Road key={seg.segment_id} segment={seg} highlighted={highlightSegmentIds.includes(seg.segment_id)} />)}
        <HotspotLayer segments={segments} />
        {nodes.map(node => {
          const right = ['N10', 'N12'].includes(node.node_id);
          const beacon = beacons.find(b => b.node_id === node.node_id);
          const sensor = health.find(n => n.node_id === node.node_id);
          const color = sensor?.status === 'CRITICAL' ? '#ff5757' : sensor?.status === 'WARNING' ? '#ff8f41' :
            beacon ? beacon.status === 'online' ? '#60cdfa' : '#a4a4a4' : '#ffda87';
          return (
            <Fragment key={node.node_id}>
              {beacon && <CircleMarker center={position(node)} radius={22} interactive={false}
                pathOptions={{ color, weight: 1, opacity: 0.7, fillOpacity: 0.17, dashArray: '3 3' }} />}
              <CircleMarker center={position(node)} radius={beacon ? 6 : 4}
                pathOptions={{ color, weight: 2, fillColor: beacon ? color : '#141516', fillOpacity: 1 }}>
                {node.node_type === 'junction' && <Tooltip permanent direction={right ? 'right' : 'left'}
                  offset={[right ? 20 : -20, 0]} className="site-name">{node.name}</Tooltip>}
                <Popup>
                  <b>{node.name || node.node_id}</b><p>{node.node_id} · {node.node_type.replaceAll('_', ' ')}</p>
                  {beacon && <p>{beacon.beacon_id} · {beacon.status}</p>}
                  {sensor && <p>{sensor.status} · {sensor.value}{sensor.unit}</p>}
                </Popup>
              </CircleMarker>
            </Fragment>
          );
        })}
        {vehicles.filter(v => v.latitude && v.longitude).map((v, index) => (
          <VehicleMarker key={v.vehicle_id} vehicle={v} connected={connected} labelSide={index % 2 ? 'bottom' : 'top'}
            mine={v.vehicle_id === myVehicleId} selected={v.vehicle_id === selectedId} onSelect={onSelect}
            conflict={v.vehicle_id === conflictVehicleId ? conflictSeverity : null} />
        ))}
        <MapTools nodes={nodes} terrain={terrain} setTerrain={setTerrain} wrapper={wrapper} selectedId={selectedId} />
      </MapContainer>
      <div className="legend">
        <span><i className="route" />Haul road</span><span><i className="blind" />Blind corner</span>
        <span><i className="beacon" />Radar beacon</span>
        {selectedId && <button className="text-btn" onClick={() => onSelect(null)}>{selectedId} <X size={14} /></button>}
      </div>
    </div>
  );
}
