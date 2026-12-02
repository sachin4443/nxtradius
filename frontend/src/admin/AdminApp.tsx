import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Inbox, Palette, Building2, KeyRound, LogOut, ExternalLink, Menu, X, Loader2, Mail, Briefcase, BarChart3 } from 'lucide-react';
import { api, ApiError } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Enquiries from './pages/Enquiries';
import Appearance from './pages/Appearance';
import Company from './pages/Company';
import Account from './pages/Account';
import Integrations from './pages/Integrations';
import CareersAdmin from './pages/Careers';
import Analytics from './pages/Analytics';
import './admin.scss';

export default function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [dbError, setDbError] = useState('');
  const check = useCallback(() => {
    api<{ username: string }>('/me').then((r) => setUser(r.username)).catch((e: ApiError) => {
      if (e.status === 503) setDbError(e.message);
      setUser(null);
    });
  }, []);
  useEffect(() => {
    document.title = 'Admin | NXT RADIUS';
    let m = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m); }
    m.content = 'noindex,nofollow';
    check();
  }, [check]);

  if (user === undefined) return <div className="adm-center"><Loader2 className="spin" size={28} /></div>;
  return (
    <Routes>
      <Route path="login" element={user ? <Navigate to="/admin" replace /> : <Login dbError={dbError} onLogin={(u) => setUser(u)} />} />
      <Route path="*" element={user ? <Shell user={user} onLogout={() => setUser(null)} /> : <Navigate to="/admin/login" replace />} />
    </Routes>
  );
}

function Shell({ user, onLogout }: { user: string; onLogout: () => void }) {
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [loc.pathname]);
  const logout = async () => { await api('/logout', { method: 'POST' }).catch(() => {}); onLogout(); nav('/admin/login'); };
  const links: [string, string, ReactNode][] = [
    ['/admin', 'Dashboard', <LayoutDashboard size={18} key="d" />],
    ['/admin/enquiries', 'Enquiries & leads', <Inbox size={18} key="e" />],
    ['/admin/visitors', 'Visitors', <BarChart3 size={18} key="v" />],
    ['/admin/careers', 'Careers', <Briefcase size={18} key="j" />],
    ['/admin/email', 'Email & AI', <Mail size={18} key="m" />],
    ['/admin/appearance', 'Theme & layout', <Palette size={18} key="a" />],
    ['/admin/company', 'Company & banner', <Building2 size={18} key="c" />],
    ['/admin/account', 'Account', <KeyRound size={18} key="k" />],
  ];
  return (
    <div className="adm">
      <aside className={`adm-side${open ? ' open' : ''}`}>
        <Link to="/admin" className="adm-brand"><img src="/brand/logo-480.webp" alt="NXT RADIUS" /><span>Admin</span></Link>
        <nav>
          {links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/admin'}>{icon} {label}</NavLink>)}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> View website</a>
          <button type="button" onClick={logout}><LogOut size={16} /> Log out</button>
        </div>
      </aside>
      <div className="adm-main">
        <header className="adm-top">
          <button className="adm-burger" type="button" aria-label="Menu" onClick={() => setOpen((v) => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <span className="adm-user"><span className="adm-avatar">{user[0]?.toUpperCase()}</span> {user}</span>
        </header>
        <div className="adm-content">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="appearance" element={<Appearance />} />
            <Route path="visitors" element={<Analytics />} />
            <Route path="careers" element={<CareersAdmin />} />
            <Route path="email" element={<Integrations />} />
            <Route path="company" element={<Company />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
