import { Activity, ArrowUpRight } from 'lucide-react';
import { useSystemStore } from '../../stores/systemStore';
import { useNodeStore } from '../../stores/nodeStore';

export default function SystemHealth({ onDetails }) {
  const health = useSystemStore(s => s.health);
  const connected = useSystemStore(s => s.wsConnected);
  const nodes = useNodeStore(s => s.nodeHealth);
  const healthy = nodes.filter(n => n.status === 'NORMAL').length;
  const rows = [
    ['Gateway', health.gateway_status || 'Unknown', health.gateway_status === 'online'],
    ['Backend', health.status, ['online','ok'].includes(health.status)],
    ['Sensor nodes', nodes.length ? healthy + '/' + nodes.length + ' normal' : 'Pending', healthy === nodes.length && healthy > 0],
    ['WebSocket', connected ? 'Connected' : 'Disconnected', connected],
  ];
  return (
    <section className="panel" data-enter>
      <div className="panel-head">
        <h2><Activity />System health</h2>
        {onDetails && <button className="text-btn" onClick={onDetails}>Details <ArrowUpRight size={15} /></button>}
      </div>
      <dl className="details">
        {rows.map(([label,value,good]) => (
          <div key={label}><dt>{label}</dt>
            <dd className={connected && good ? 'green' : 'amber'}><i className="dot" />
              {!connected && label !== 'WebSocket' ? 'Unknown' : value}
            </dd>
          </div>
        ))}
        {!onDetails && <div><dt>Uptime</dt><dd>{Math.floor(health.uptime_seconds / 60)}m {health.uptime_seconds % 60}s</dd></div>}
      </dl>
    </section>
  );
}
