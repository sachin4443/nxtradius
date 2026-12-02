import { useState, type FormEvent } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';
import { api } from '../api';

export default function Account() {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [rep, setRep] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== rep) { setMsg({ ok: false, t: 'The new passwords do not match.' }); return; }
    setBusy(true);
    try { const r = await api<{ message: string }>('/password', { method: 'POST', json: { current: cur, next } }); setMsg({ ok: true, t: r.message }); setCur(''); setNext(''); setRep(''); }
    catch (ex) { setMsg({ ok: false, t: (ex as Error).message }); } finally { setBusy(false); }
  };
  return (
    <>
      <div className="adm-head"><div><h1>Account</h1><p>Change the admin password. Use a strong password you do not use elsewhere.</p></div></div>
      <form className="adm-card" style={{ maxWidth: 520 }} onSubmit={submit}>
        <h2>Change password</h2>
        {msg && <div className={`alert ${msg.ok ? 'alert-success' : 'alert-danger'}`}>{msg.t}</div>}
        <label className="form-label" htmlFor="p-c">Current password</label>
        <input id="p-c" type="password" className="form-control mb-3" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required />
        <label className="form-label" htmlFor="p-n">New password</label>
        <input id="p-n" type="password" className="form-control mb-1" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
        <div className="form-text mb-3">At least 8 characters with letters and numbers.</div>
        <label className="form-label" htmlFor="p-r">Repeat new password</label>
        <input id="p-r" type="password" className="form-control mb-4" autoComplete="new-password" value={rep} onChange={(e) => setRep(e.target.value)} required />
        <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : <KeyRound size={16} />} Update password</button>
      </form>
    </>
  );
}
