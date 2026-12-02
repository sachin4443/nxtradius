import { useEffect, useState } from 'react';
import { Users, Eye, Globe, MonitorSmartphone } from 'lucide-react';
import { api } from '../api';

interface Data {
  today: { date: string; visitors: number; views: number; ips: number };
  total: { visitors: number; views: number; ips: number };
  daily: { date: string; visitors: number; views: number; ips: number }[];
  topPages: { name: string; count: number }[]; referrers: { name: string; count: number }[];
  devices: { name: string; count: number }[]; browsers: { name: string; count: number }[];
  topIps: { ip: string; views: number; lastSeen: string; pages: number }[];
  recent: { createdAt: string; ip: string; path: string; device: string; browser: string; referrer: string }[];
}

function Bars({ items }: { items: { name: string; count: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return <>{items.map((i) => <div key={i.name} className="mb-2"><div className="d-flex justify-content-between" style={{ fontSize: '.85rem', fontWeight: 600 }}><span className="text-truncate me-2">{i.name}</span><span>{i.count}</span></div><div className="adm-progress"><i style={{ width: `${(i.count / max) * 100}%` }} /></div></div>)}</>;
}

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState<Data | null>(null); const [err, setErr] = useState('');
  useEffect(() => { setD(null); api<Data>(`/analytics?days=${days}`).then(setD).catch((e) => setErr(e.message)); }, [days]);
  if (err) return <div className="alert alert-danger">{err}</div>;
  const max = Math.max(1, ...(d?.daily ?? []).map((x) => x.views));
  return (
    <>
      <div className="adm-head"><div><h1>Visitors</h1><p>Who visits the website – per day, page, device and IP address (times in IST).</p></div>
        <div className="filter-bar">{[7, 30, 90].map((n) => <button key={n} className={days === n ? 'on' : ''} onClick={() => setDays(n)}>{n} days</button>)}</div>
      </div>
      {!d ? <p className="text-muted-2">Loading…</p> : (
        <>
          <div className="row g-3 mb-3">
            {[[Users, 'Visitors today', d.today.visitors, '#1f5eff'], [Eye, 'Page views today', d.today.views, '#7c3aed'], [Users, `Visitors (${days} days)`, d.total.visitors, '#059669'], [Globe, `Unique IPs (${days} days)`, d.total.ips, '#ea580c']].map(([I, l, v, c]) => {
              const C = I as typeof Users;
              return <div key={l as string} className="col-6 col-xl-3"><div className="adm-card adm-kpi"><span className="icon-3d sm" style={{ ['--c' as string]: c as string }}><C size={20} /></span><div><span>{l as string}</span><strong>{v as number}</strong></div></div></div>;
            })}
          </div>
          <div className="adm-card mb-3">
            <h2>Visitors per day</h2>
            <div className="adm-chart" style={{ height: 240 }}>
              {d.daily.map((x) => (
                <div key={x.date} className="col-bar" title={`${x.date}: ${x.visitors} visitors, ${x.views} views, ${x.ips} IPs`}>
                  <span className="v">{x.visitors || ''}</span>
                  <i className="stack" style={{ height: `${(x.views / max) * 100}%` }}><b style={{ height: `${x.views ? (x.visitors / x.views) * 100 : 0}%` }} /></i>
                  {d.daily.length <= 31 && <span className="l">{x.date.slice(5)}</span>}
                </div>
              ))}
            </div>
            <small className="text-muted-2">Dark bar = visitors, light bar = page views.</small>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-xl-4"><div className="adm-card h-100"><h2>Top pages</h2><Bars items={d.topPages} /></div></div>
            <div className="col-xl-4"><div className="adm-card h-100"><h2>Where visitors come from</h2><Bars items={d.referrers} /></div></div>
            <div className="col-xl-4"><div className="adm-card h-100"><h2 className="d-flex gap-2 align-items-center"><MonitorSmartphone size={17} /> Devices & browsers</h2><Bars items={d.devices} /><hr /><Bars items={d.browsers} /></div></div>
          </div>
          <div className="row g-3">
            <div className="col-xl-5"><div className="adm-card h-100"><h2>Most active IP addresses</h2><div className="table-responsive"><table className="table adm-table mb-0"><thead><tr><th>IP</th><th>Views</th><th>Pages</th><th>Last seen</th></tr></thead><tbody>{d.topIps.map((x) => <tr key={x.ip}><td><code>{x.ip}</code></td><td>{x.views}</td><td>{x.pages}</td><td style={{ whiteSpace: 'nowrap' }}>{new Date(x.lastSeen).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td></tr>)}</tbody></table></div></div></div>
            <div className="col-xl-7"><div className="adm-card h-100"><h2>Latest visits</h2><div className="table-responsive" style={{ maxHeight: 460, overflowY: 'auto' }}><table className="table adm-table mb-0"><thead><tr><th>Time</th><th>IP</th><th>Page</th><th>Device</th><th>From</th></tr></thead><tbody>
              {d.recent.length === 0 && <tr><td colSpan={5} className="text-muted-2">No visits recorded yet.</td></tr>}
              {d.recent.map((x, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{new Date(x.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' })}</td><td><code>{x.ip}</code></td><td>{x.path}</td><td>{x.device} · {x.browser}</td><td className="text-truncate" style={{ maxWidth: 160 }}>{x.referrer || '—'}</td></tr>)}
            </tbody></table></div></div></div>
          </div>
        </>
      )}
    </>
  );
}
