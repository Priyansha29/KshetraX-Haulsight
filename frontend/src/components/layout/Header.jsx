import { useEffect, useState } from 'react';
import { Activity, LayoutDashboard, Truck, Clock3 } from 'lucide-react';
import { useSystemStore } from '../../stores/systemStore';

const pages = [
  ['control-room', 'Control room', LayoutDashboard],
  ['driver', 'Driver view', Truck],
  ['diagnostics', 'Diagnostics', Activity],
];
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium', timeZone: 'Asia/Kolkata' });

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time><Clock3 size={15} />{timeFormat.format(now)} <span>IST</span></time>;
}

export default function Header({ view, setView }) {
  const connected = useSystemStore(s => s.wsConnected);
  const degraded = useSystemStore(s => s.health.gateway_status === 'degraded');
  return (
    <header className="mast">
      <div className="shell mast-inner">
        <div className="brand"><img src="/favicon.svg" width="37" alt="" />HaulSight</div>
        <nav aria-label="Dashboard view">
          {pages.map(([id, label, Icon]) => (
            <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
              <Icon size={17} />{label}
            </button>
          ))}
        </nav>
        <div className="connection">
          <span role="status" className={connected && !degraded ? 'green' : 'amber'}>
            <i className="dot" />{!connected ? 'Reconnecting' : degraded ? 'Gateway degraded' : 'System online'}
          </span>
          <Clock />
        </div>
      </div>
      {!connected && <div className="disconnect" role="status">Live feed unavailable. Waiting for updates. Any displayed readings may be out of date.</div>}
    </header>
  );
}
