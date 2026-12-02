import { useEffect, useState } from 'react';
import { Save, Loader2, Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { SiteSettings } from '../../site/settings';

export default function Company() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { api<SiteSettings>('/settings').then(setS).catch((e) => setMsg(e.message)); }, []);
  if (!s) return <p className="text-muted-2">{msg || 'Loading…'}</p>;
  const c = s.company;
  const setC = (k: keyof SiteSettings['company'], v: string) => setS({ ...s, company: { ...c, [k]: v } });
  const save = async () => {
    setBusy(true); setMsg('');
    try { setS(await api<SiteSettings>('/settings', { method: 'PUT', json: s })); setMsg('Saved.'); }
    catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  const field = (k: keyof SiteSettings['company'], label: string, help?: string, type = 'text') => (
    <div className="col-md-6">
      <label className="form-label" htmlFor={`co-${k}`}>{label}</label>
      <input id={`co-${k}`} type={type} className="form-control" value={c[k]} onChange={(e) => setC(k, e.target.value)} />
      {help && <div className="form-text">{help}</div>}
    </div>
  );
  return (
    <>
      <div className="adm-head"><div><h1>Company & banner</h1><p>Public details shown on the website. Leave a field empty to hide it.</p></div>
        <div className="d-flex gap-2 align-items-center">{msg && <span className="text-muted-2" style={{ fontSize: '.88rem' }}>{msg}</span>}<button className="btn btn-primary btn-sm" onClick={save} disabled={busy}>{busy ? <Loader2 className="spin" size={15} /> : <Save size={15} />} Save</button></div>
      </div>
      <div className="adm-card mb-3">
        <h2>Company</h2>
        <div className="row g-3">
          {field('name', 'Company name')}
          {field('tagline', 'Tagline')}
          {field('publicPhone', 'Public phone (optional)', 'Shown in the footer and on the contact page.')}
          {field('publicEmail', 'Public business email (optional)', 'Only if you want an email shown – e.g. sales@yourdomain. Enquiries still go to the server-side mailbox.', 'email')}
          <div className="col-12">{field('address', 'Office address (optional)')}</div>
        </div>
      </div>
      <div className="adm-card mb-3">
        <h2>Social links (optional)</h2>
        <div className="row g-3">
          {field('linkedIn', 'LinkedIn URL', 'Must start with https://', 'url')}
          {field('facebook', 'Facebook URL', undefined, 'url')}
          {field('instagram', 'Instagram URL', undefined, 'url')}
          {field('youTube', 'YouTube URL', undefined, 'url')}
          {field('x', 'X (Twitter) URL', undefined, 'url')}
        </div>
      </div>
      <div className="adm-card mb-3">
        <h2>“In numbers” counters (home page)</h2>
        <p className="text-muted-2" style={{ fontSize: '.85rem' }}>These numbers count up from 0 when visitors scroll to them. Up to 6 items.</p>
        {s.stats.map((st, i) => (
          <div key={i} className="stat-row">
            <input type="number" className="form-control" aria-label="Value" value={st.value} min={0} onChange={(e) => { const x = [...s.stats]; x[i] = { ...st, value: Number(e.target.value) }; setS({ ...s, stats: x }); }} />
            <input className="form-control" aria-label="Suffix" placeholder="+ / %" maxLength={4} value={st.suffix} onChange={(e) => { const x = [...s.stats]; x[i] = { ...st, suffix: e.target.value }; setS({ ...s, stats: x }); }} />
            <input className="form-control" aria-label="Label" maxLength={40} value={st.label} onChange={(e) => { const x = [...s.stats]; x[i] = { ...st, label: e.target.value }; setS({ ...s, stats: x }); }} />
            <select className="form-select" aria-label="Icon" value={st.icon} onChange={(e) => { const x = [...s.stats]; x[i] = { ...st, icon: e.target.value }; setS({ ...s, stats: x }); }}>
              {['Boxes', 'Sparkles', 'Building2', 'Router', 'Users', 'Award', 'Rocket', 'Server', 'Wifi', 'Smile', 'Globe2', 'ShieldCheck', 'Clock', 'Handshake'].map((ic) => <option key={ic}>{ic}</option>)}
            </select>
            <button type="button" className="btn btn-light-outline btn-sm text-danger" aria-label="Remove" onClick={() => setS({ ...s, stats: s.stats.filter((_, k) => k !== i) })}><Trash2 size={14} /></button>
          </div>
        ))}
        {s.stats.length < 6 && <button type="button" className="btn btn-light-outline btn-sm" onClick={() => setS({ ...s, stats: [...s.stats, { value: 100, suffix: '+', label: 'happy customers', icon: 'Smile' }] })}><Plus size={14} /> Add counter</button>}
      </div>
      <div className="adm-card">
        <h2>Announcement banner</h2>
        <div className="form-check form-switch mb-3"><input className="form-check-input" type="checkbox" id="an-on" checked={s.announcement.enabled} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, enabled: e.target.checked } })} /><label className="form-check-label" htmlFor="an-on">Show a banner above the header</label></div>
        <div className="row g-3">
          <div className="col-md-8"><label className="form-label" htmlFor="an-t">Text</label><input id="an-t" className="form-control" maxLength={160} value={s.announcement.text} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, text: e.target.value } })} placeholder="e.g. New: Cisco IOS-XR support in NXT Radius" /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="an-l">Link (optional)</label><input id="an-l" className="form-control" value={s.announcement.link} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, link: e.target.value } })} placeholder="/products/nxt-radius" /></div>
        </div>
      </div>
    </>
  );
}
