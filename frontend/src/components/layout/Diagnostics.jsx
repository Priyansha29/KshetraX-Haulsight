import SystemHealth from '../panels/SystemHealth';
import { RadarAIPanel, ProductionPanel, NodeHealthPanel } from '../ai/AIPanels';
import { useAIStore } from '../../stores/aiStore';

export default function Diagnostics() {
  const visibility = useAIStore(s => s.visibility);
  return (
    <>
      <div className="page-head" data-enter><div className="title"><h1>Diagnostics</h1><span className="mode">Simulation</span></div></div>
      <div className="diagnostics">
        <SystemHealth />
        <NodeHealthPanel />
        <RadarAIPanel />
        <ProductionPanel />
        <section className="panel" data-enter>
          <div className="panel-head"><h2>Visibility estimate</h2></div>
          <dl className="details">
            <div><dt>Visible range</dt><dd>{visibility.estimated_visibility_m ?? '—'} m</dd></div>
            <div><dt>Fog severity</dt><dd>{visibility.fog_severity}</dd></div>
            <div><dt>Confidence</dt><dd>{visibility.confidence}%</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
