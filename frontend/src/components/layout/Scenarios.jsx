import { useRef, useState } from 'react';
import { ChevronDown, Play, RotateCcw, X, Check, ChevronRight } from 'lucide-react';
import { runScenario } from '../../api/client';
import { useSystemStore } from '../../stores/systemStore';

const scenarios = [
  ['1', 'Blind corner', 'Two vehicles approach Blind Corner Alpha.'],
  ['2', 'Network loss', 'Interrupt two vehicle feeds while radar stays online.'],
  ['3', 'Unlisted vehicle', 'Detect a vehicle without an onboard unit.'],
  ['scenario_ai_fog', 'Dense fog', 'Reduce visibility and adjust the risk thresholds.'],
  ['scenario_ai_visibility', 'Clear conditions', 'Restore normal visibility.'],
  ['scenario_ai_radar_false_positive', 'Radar · rock', 'Classify a stationary object.'],
  ['scenario_ai_radar_vehicle', 'Radar · vehicle', 'Identify a moving vehicle.'],
  ['scenario_ai_hotspot', 'Risk hotspots', 'Show areas with repeated alerts on the map.'],
  ['scenario_ai_production', 'Production forecast', 'Estimate the effect of fog on haul time.'],
  ['scenario_ai_node_health', 'Sensor fault', 'Simulate overheating at Blind Corner Alpha.'],
];

export default function Scenarios() {
  const dialog = useRef(null);
  const connected = useSystemStore(s => s.wsConnected);
  const scenario = useSystemStore(s => s.scenario);
  const active = scenarios.find(([id]) => (id.length === 1 ? 'scenario_' + id : id) === scenario?.name);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function start(id) {
    dialog.current.close();
    setPending(true);
    setError('');
    try {
      await runScenario(id);
    } catch {
      setError('Could not update the simulation. Check the connection and try again.');
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <div className="page-head" data-enter>
        <div className="title"><h1>Operations overview</h1><span className="mode">Simulation</span></div>
        <div className="actions">
          <button className="btn" onClick={() => start('reset')} disabled={!connected || pending}>
            <RotateCcw size={15} /> Reset
          </button>
          <button className="btn primary" onClick={() => dialog.current.showModal()} disabled={pending}>
            <Play size={14} fill="currentColor" />{pending ? 'Updating…' : 'Run scenario'} <ChevronDown size={15} />
          </button>
        </div>
      </div>
      {active && <div className="notice" role="status"><b>{active[1]}</b> {active[2]}</div>}
      {error && <div role="alert" className="notice red">{error}</div>}
      <dialog ref={dialog} aria-labelledby="scenario-title" data-lenis-prevent>
        <div className="panel-head">
          <h2 id="scenario-title">Run a simulation</h2>
          <button className="icon-btn" aria-label="Close" onClick={() => dialog.current.close()}><X /></button>
        </div>
        {!connected && <div className="notice">Connect the backend to run scenarios.</div>}
        {scenarios.map(([id, label, desc]) => (
          <button className="scenario" key={id} onClick={() => start(id)} disabled={!connected}>
            <span>{label}<small>{desc}</small></span>
            {active?.[0] === id ? <Check className="green" /> : <ChevronRight />}
          </button>
        ))}
      </dialog>
    </>
  );
}
