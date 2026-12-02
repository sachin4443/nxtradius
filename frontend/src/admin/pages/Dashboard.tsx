import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Sparkles, CalendarDays, TrendingUp, ArrowRight, Palette, ExternalLink } from 'lucide-react';
import { api, statusColor } from '../api';

interface Stats {
  total: number; newCount: number; today: number; last7Days: number;
  byType: { name: string; count: number }[]; byProduct: { name: string; count: number }[];
  daily: { date: string; count: number }[];
  recent: { id: number; createdAt: string; name: string; company: string; productName: string; enquiryType: string; status: string }[];
}

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api<Stats>('/stats').then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="alert alert-danger">{err}</div>;
  if (!s) return <p className="text-muted-2">Loading…</p>;

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setUTCDate(d.getUTCDate() - 13 + i);
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), count: s.daily.find((x) => x.date === key)?.count ?? 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  const maxType = Math.max(1, ...s.byType.map((t) => t.count));

  return (
    <>
      <div className="adm-head"><div><h1>Dashboard</h1><p>Enquiries from the website at a glance.</p></div>
        <div className="d-flex gap-2"><Link to="/admin/appearance" className="btn btn-light-outline btn-sm"><Palette size={15} /> Theme & layout</Link><a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm"><ExternalLink size={15} /> Open website</a></div>
      </div>
      <div className="row g-3 mb-4">
        {[[Inbox, 'Total enquiries', s.total, '#1f5eff'], [Sparkles, 'New (unanswered)', s.newCount, '#ea580c'], [CalendarDays, 'Today', s.today, '#059669'], [TrendingUp, 'Last 7 days', s.last7Days, '#7c3aed']].map(([I, l, v, c]) => {
          const C = I as typeof Inbox;
          return (
            <div key={l as string} className="col-6 col-xl-3">
              <div className="adm-card adm-kpi"><span className="icon-3d sm" style={{ ['--c' as string]: c as string }}><C size={20} /></span><div><span>{l as string}</span><strong>{v as number}</strong></div></div>
            </div>
          );
        })}
      </div>
      <div className="row g-3 mb-4">
        <div className="col-xl-8">
          <div className="adm-card h-100">
            <h2>Enquiries – last 14 days</h2>
            <div className="adm-chart" role="img" aria-label="Enquiries per day">
              {days.map((d) => (
                <div key={d.key} className="col-bar" title={`${d.label}: ${d.count}`}>
                  <span className="v">{d.count || ''}</span>
                  <i style={{ height: `${(d.count / max) * 100}%` }} />
                  <span className="l">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="adm-card h-100">
            <h2>By enquiry type</h2>
            {s.byType.length === 0 && <p className="text-muted-2">No enquiries yet.</p>}
            {s.byType.map((t) => (
              <div key={t.name} className="mb-3">
                <div className="d-flex justify-content-between" style={{ fontSize: '.88rem', fontWeight: 600 }}><span>{t.name}</span><span>{t.count}</span></div>
                <div className="adm-progress"><i style={{ width: `${(t.count / maxType) * 100}%` }} /></div>
              </div>
            ))}
            {s.byProduct.length > 0 && <><h2 className="mt-4">Top products</h2>{s.byProduct.map((p) => <div key={p.name} className="d-flex justify-content-between py-1" style={{ fontSize: '.88rem', borderBottom: '1px solid var(--line)' }}><span>{p.name}</span><strong>{p.count}</strong></div>)}</>}
          </div>
        </div>
      </div>
      <div className="adm-card">
        <div className="d-flex justify-content-between align-items-center mb-2"><h2 className="m-0">Latest enquiries</h2><Link to="/admin/enquiries" className="link-arrow" style={{ fontSize: '.9rem' }}>View all <ArrowRight size={15} /></Link></div>
        <div className="table-responsive">
          <table className="table adm-table mb-0">
            <thead><tr><th>Date</th><th>Name</th><th>Product</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {s.recent.length === 0 && <tr><td colSpan={5} className="text-muted-2">No enquiries yet – they will appear here as soon as someone submits a form.</td></tr>}
              {s.recent.map((r) => (
                <tr key={r.id}><td>{new Date(r.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td><td><strong>{r.name}</strong><br /><small className="text-muted-2">{r.company}</small></td><td>{r.productName}</td><td>{r.enquiryType}</td><td><span className={`pill ${statusColor[r.status] ?? 'gray'}`}>{r.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
