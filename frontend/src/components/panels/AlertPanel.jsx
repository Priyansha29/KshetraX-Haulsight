import { useState } from 'react';
import { Bell, ShieldCheck, X, Radio } from 'lucide-react';
import { useAlertStore } from '../../stores/alertStore';
import { useSystemStore } from '../../stores/systemStore';
import { useAIStore } from '../../stores/aiStore';
import { acknowledgeAlert, fetchAlertHistory } from '../../api/client';

const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium', timeZone: 'Asia/Kolkata' });
function AlertRow({ item, historical }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const visibility = useAIStore(s => s.visibility);
  const connected = useSystemStore(s => s.wsConnected);
  const stamp = item.created_at;
  // The simulator serializes UTC without a timezone suffix.
  const date = stamp && new Date(/Z|[+-]\d\d:\d\d$/.test(stamp) ? stamp : stamp + 'Z');
  async function acknowledge() {
    setError(false);
    setPending(true);
    try {
      await acknowledgeAlert(item.alert_id);
      useAlertStore.getState().updateAlert({ alert_id: item.alert_id, status: 'acknowledged' });
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <article className="alert-row">
      <div>
        <b className={item.severity === 'CRITICAL' ? 'red' : 'amber'}>{item.severity}</b>
        <b>{item.vehicle_ids?.join(' ↔ ')}</b>
        {date && <time title={date.toISOString()}>{historical && date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} {clock.format(date)} IST</time>}
        {!historical && item.status === 'active' ?
          <button className="btn" onClick={acknowledge} disabled={pending || !connected}>{pending ? 'Saving…' : 'Acknowledge'}</button> :
          <span>{item.status}</span>}
      </div>
      <p>{item.reason}</p>
      {!historical && /low visibility/i.test(item.reason) && visibility.estimated_visibility_m != null &&
        <p>Visibility {Math.round(visibility.estimated_visibility_m)} m · {visibility.confidence}% confidence</p>}
      {error && <p role="alert" className="red">Could not acknowledge this alert. Try again.</p>}
    </article>
  );
}

export default function AlertPanel() {
  const active = useAlertStore(s => s.activeAlerts);
  const connected = useSystemStore(s => s.wsConnected);
  const warning = useSystemStore(s => s.warning);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  async function toggleHistory() {
    if (history) return setHistory(null);
    setLoading(true);
    setError(false);
    try { setHistory(await fetchAlertHistory()); }
    catch { setError(true); }
    finally { setLoading(false); }
  }
  return (
    <section className="panel alerts" id="alerts" data-enter>
      <div className="panel-head">
        <h2><Bell /> {history ? 'Alert history' : 'Active alerts'} <span className="count">{(history || active).length}</span></h2>
        <button className="text-btn" onClick={toggleHistory} disabled={loading}>
          {loading ? 'Loading…' : history ? 'Back to active' : 'View history'}
        </button>
      </div>
      {error && <p role="alert" className="notice red">Could not load alert history.</p>}
      {warning && <div role="alert" className="notice"><Radio size={16} />{warning.message}
        <button className="icon-btn" aria-label="Dismiss radar message" onClick={() => useSystemStore.getState().setWarning(null)}><X /></button>
      </div>}
      {history && active.length > 0 && <button className="notice" onClick={toggleHistory}>Review {active.length} current alerts</button>}
      {(history || active).map(item => <AlertRow key={item.alert_id} item={item} historical={!!history} />)}
      {!(history || active).length && (
        <div className="empty">
          {!history && connected && <ShieldCheck size={28} className="green" />}
          {history ? 'No recorded alerts' : connected ? 'No active collision alerts' : 'Waiting for the live feed'}
        </div>
      )}
    </section>
  );
}
