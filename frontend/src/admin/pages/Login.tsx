import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogIn, AlertTriangle } from 'lucide-react';
import { api } from '../api';

export default function Login({ onLogin, dbError }: { onLogin: (u: string) => void; dbError?: string }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState(dbError ?? '');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await api<{ username: string }>('/login', { method: 'POST', json: { username: u, password: p } });
      onLogin(r.username);
      nav('/admin');
    } catch (ex) {
      setErr((ex as Error).message);
    } finally { setBusy(false); }
  };
  return (
    <div className="adm-login">
      <div className="adm-login-art" aria-hidden="true" />
      <form className="adm-login-card" onSubmit={submit}>
        <img src="/brand/logo-480.webp" alt="NXT RADIUS" style={{ width: 170 }} />
        <h1>Admin sign in</h1>
        <p className="text-muted-2">Manage enquiries, theme and website layout.</p>
        {err && <div className="alert alert-danger d-flex gap-2"><AlertTriangle size={18} className="flex-none mt-1" /> {err}</div>}
        <label className="form-label" htmlFor="adm-u">Username</label>
        <input id="adm-u" className="form-control mb-3" autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} required />
        <label className="form-label" htmlFor="adm-p">Password</label>
        <input id="adm-p" type="password" className="form-control mb-4" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} required />
        <button className="btn btn-primary w-100 btn-lg" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : <LogIn size={18} />} Sign in</button>
        <a href="/" className="d-block text-center mt-3" style={{ fontSize: '.9rem' }}>← Back to website</a>
      </form>
    </div>
  );
}
