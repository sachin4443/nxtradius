import { useCallback, useEffect, useState } from 'react';
import { Search, Download, Trash2, X, Mail, Phone, Save, Loader2, MailCheck, MailX } from 'lucide-react';
import { api, statuses, statusColor, type Enquiry } from '../api';

export default function Enquiries() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<Enquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const pageSize = 20;

  const load = useCallback(() => {
    setLoading(true);
    const p = new URLSearchParams({ page: String(page), pageSize: String(pageSize), status, q: query, type });
    api<{ items: Enquiry[]; total: number }>(`/enquiries?${p}`).then((r) => { setItems(r.items); setTotal(r.total); setErr(''); }).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, [page, status, query, type]);
  useEffect(load, [load]);
  useEffect(() => { const t = setTimeout(() => { setPage(1); setQuery(q.trim()); }, 350); return () => clearTimeout(t); }, [q]);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const exportHref = `/api/admin/enquiries/export.csv?${new URLSearchParams({ status, q: query, type })}`;

  return (
    <>
      <div className="adm-head"><div><h1>Enquiries</h1><p>Every form submission from the website is stored here.</p></div>
        <a className="btn btn-light-outline btn-sm" href={exportHref}><Download size={15} /> Export CSV</a>
      </div>
      <div className="adm-card mb-3">
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="search-box flex-grow-1" style={{ minWidth: 220 }}><Search size={17} /><input className="form-control" placeholder="Search name, company, email, mobile, product, message…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search enquiries" /></div>
          <select className="form-select" style={{ width: 'auto' }} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Enquiry type">
            {['All', 'Request a Demo', 'Pricing Enquiry', 'Purchase Enquiry', 'Customization', 'Technical Support', 'General Enquiry', 'Franchise / Partnership', 'Chatbot Lead'].map((t) => <option key={t} value={t}>{t === 'All' ? 'All types' : t}</option>)}
          </select>
          <div className="filter-bar">
            {['All', ...statuses].map((s) => <button key={s} type="button" className={status === s ? 'on' : ''} onClick={() => { setStatus(s); setPage(1); }}>{s}</button>)}
          </div>
        </div>
      </div>
      {err && <div className="alert alert-danger">{err}</div>}
      <div className="adm-card p-0">
        <div className="table-responsive">
          <table className="table adm-table mb-0 adm-clickable">
            <thead><tr><th>Date</th><th>Name / company</th><th>Contact</th><th>Product</th><th>Type</th><th>Status</th><th>Email</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={7}><Loader2 className="spin" size={18} /> Loading…</td></tr>}
              {!loading && items.length === 0 && <tr><td colSpan={7} className="text-muted-2">No enquiries found.</td></tr>}
              {!loading && items.map((e) => (
                <tr key={e.id} onClick={() => setSel(e)} tabIndex={0} onKeyDown={(k) => k.key === 'Enter' && setSel(e)}>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td><strong>{e.name}</strong><br /><small className="text-muted-2">{e.company || '—'}</small></td>
                  <td><small>{e.email}<br />{e.mobile}</small></td>
                  <td>{e.productName}</td>
                  <td>{e.enquiryType}</td>
                  <td><span className={`pill ${statusColor[e.status] ?? 'gray'}`}>{e.status}</span></td>
                  <td>{e.emailSent ? <MailCheck size={17} color="#16a34a" aria-label="Email sent" /> : <MailX size={17} color="#c3cbe0" aria-label="Email not sent" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="d-flex justify-content-between align-items-center p-3" style={{ fontSize: '.88rem' }}>
          <span className="text-muted-2">{total} enquiries</span>
          <div className="d-flex gap-2 align-items-center">
            <button className="btn btn-light-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page} / {pages}</span>
            <button className="btn btn-light-outline btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </div>
      {sel && <Detail e={sel} onClose={() => setSel(null)} onChange={(n) => { setSel(n); setItems((l) => l.map((x) => (x.id === n.id ? n : x))); }} onDelete={() => { setSel(null); load(); }} />}
    </>
  );
}

function Detail({ e, onClose, onChange, onDelete }: { e: Enquiry; onClose: () => void; onChange: (e: Enquiry) => void; onDelete: () => void }) {
  const [status, setStatus] = useState(e.status);
  const [note, setNote] = useState(e.adminNote);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setStatus(e.status); setNote(e.adminNote); setMsg(''); }, [e.id]);
  useEffect(() => { const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const save = async () => {
    setBusy(true);
    try { onChange(await api<Enquiry>(`/enquiries/${e.id}`, { method: 'PATCH', json: { status, adminNote: note } })); setMsg('Saved'); }
    catch (ex) { setMsg((ex as Error).message); } finally { setBusy(false); }
  };
  const del = async () => {
    if (!window.confirm(`Delete the enquiry from ${e.name}? This cannot be undone.`)) return;
    await api(`/enquiries/${e.id}`, { method: 'DELETE' }); onDelete();
  };
  const subject = encodeURIComponent(`Re: ${e.enquiryType} – ${e.productName}`);
  return (
    <div className="adm-drawer-wrap" onClick={onClose}>
      <aside className="adm-drawer" role="dialog" aria-modal="true" aria-label={`Enquiry from ${e.name}`} onClick={(ev) => ev.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div><span className={`pill ${statusColor[e.status] ?? 'gray'}`}>{e.status}</span><h2 className="h4 mt-2 mb-0">{e.name}</h2><span className="text-muted-2">{e.company || 'No company'}</span></div>
          <button className="btn btn-light-outline btn-sm" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <dl className="adm-dl">
          <dt>Received</dt><dd>{new Date(e.createdAt).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}</dd>
          <dt>Type</dt><dd>{e.enquiryType}</dd>
          <dt>Product</dt><dd>{e.productName}</dd>
          <dt>Email</dt><dd><a href={`mailto:${e.email}?subject=${subject}`}>{e.email}</a></dd>
          <dt>Mobile</dt><dd><a href={`tel:${e.mobile.replace(/[^\d+]/g, '')}`}>{e.mobile}</a></dd>
          <dt>Page</dt><dd>{e.page}</dd>
          <dt>Email sent</dt><dd>{e.emailSent ? 'Yes' : 'No (SMTP not configured or failed)'}</dd>
        </dl>
        <h3 className="h6 mt-3">Requirement</h3>
        <div className="adm-message">{e.message}</div>
        <div className="d-flex gap-2 my-3">
          <a className="btn btn-primary btn-sm" href={`mailto:${e.email}?subject=${subject}`}><Mail size={15} /> Reply by email</a>
          <a className="btn btn-light-outline btn-sm" href={`tel:${e.mobile.replace(/[^\d+]/g, '')}`}><Phone size={15} /> Call</a>
        </div>
        <label className="form-label" htmlFor="enq-status">Status</label>
        <select id="enq-status" className="form-select mb-3" value={status} onChange={(ev) => setStatus(ev.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
        <label className="form-label" htmlFor="enq-note">Internal note</label>
        <textarea id="enq-note" className="form-control mb-3" rows={4} maxLength={2000} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Call summary, quote sent, follow-up date…" />
        <div className="d-flex justify-content-between align-items-center">
          <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : <Save size={16} />} Save</button>
          <span className="text-muted-2" style={{ fontSize: '.88rem' }}>{msg}</span>
          <button className="btn btn-light-outline btn-sm text-danger" onClick={del}><Trash2 size={15} /> Delete</button>
        </div>
      </aside>
    </div>
  );
}
