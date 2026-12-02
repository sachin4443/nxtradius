import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2, Send, Loader2, X, Download, Users, Briefcase, Mail, Pencil } from 'lucide-react';
import { api } from '../api';

interface Job { id: number; slug: string; title: string; department: string; location: string; jobType: string; experience: string; salary: string; summary: string; description: string; skills: string; isOpen: boolean; createdAt: string; alertSentAt?: string; alertCount: number; applications: number }
interface App { id: number; jobId?: number; jobTitle: string; name: string; email: string; mobile: string; experience: string; currentCompany: string; message: string; resumeFile: string; resumeName: string; status: string; adminNote: string; createdAt: string }
interface Sub { id: number; email: string; name: string; active: boolean; createdAt: string }
const empty = { title: '', department: '', location: 'Remote / On-site', jobType: 'Full-time', experience: '', salary: '', summary: '', description: '', skills: '', isOpen: true, notifySubscribers: true };
const appStatus = ['New', 'Shortlisted', 'Interview', 'Rejected', 'Hired'];
const dt = (s: string) => new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Careers() {
  const [tab, setTab] = useState<'jobs' | 'apps' | 'subs'>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]); const [apps, setApps] = useState<App[]>([]); const [subs, setSubs] = useState<Sub[]>([]);
  const [edit, setEdit] = useState<(typeof empty & { id?: number }) | null>(null);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    api<Job[]>('/jobs').then(setJobs).catch((e) => setMsg(e.message));
    api<App[]>('/applications').then(setApps).catch(() => {});
    api<Sub[]>('/subscribers').then(setSubs).catch(() => {});
  }, []);
  useEffect(load, [load]);
  const saveJob = async () => {
    if (!edit) return; setBusy(true); setMsg('');
    try {
      if (edit.id) await api(`/jobs/${edit.id}`, { method: 'PUT', json: edit });
      else { const r = await api<{ alertQueued: boolean; subscribers: number }>('/jobs', { method: 'POST', json: edit }); if (r.alertQueued) setMsg(`Job published – alert is being emailed to ${r.subscribers} subscriber(s).`); }
      setEdit(null); load();
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  const active = subs.filter((s) => s.active).length;
  return (
    <>
      <div className="adm-head"><div><h1>Careers</h1><p>Post jobs, read applications and manage job-alert subscribers.</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setEdit({ ...empty })}><Plus size={15} /> New job</button>
      </div>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="filter-bar mb-3">
        <button className={tab === 'jobs' ? 'on' : ''} onClick={() => setTab('jobs')}><Briefcase size={14} /> Jobs ({jobs.length})</button>
        <button className={tab === 'apps' ? 'on' : ''} onClick={() => setTab('apps')}><Users size={14} /> Applications ({apps.length})</button>
        <button className={tab === 'subs' ? 'on' : ''} onClick={() => setTab('subs')}><Mail size={14} /> Subscribers ({active})</button>
      </div>
      {tab === 'jobs' && (
        <div className="adm-card p-0"><div className="table-responsive"><table className="table adm-table mb-0">
          <thead><tr><th>Job</th><th>Status</th><th>Applications</th><th>Alert</th><th /></tr></thead>
          <tbody>
            {jobs.length === 0 && <tr><td colSpan={5} className="text-muted-2">No jobs yet – click “New job”. When you publish, every subscriber gets an email automatically.</td></tr>}
            {jobs.map((j) => (
              <tr key={j.id}>
                <td><strong>{j.title}</strong><br /><small className="text-muted-2">{[j.department, j.location, j.jobType].filter(Boolean).join(' · ')}</small></td>
                <td><span className={`pill ${j.isOpen ? 'green' : 'gray'}`}>{j.isOpen ? 'Open' : 'Closed'}</span></td>
                <td>{j.applications}</td>
                <td><small>{j.alertSentAt ? `Sent to ${j.alertCount} · ${dt(j.alertSentAt)}` : 'Not sent'}</small></td>
                <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-light-outline btn-sm me-1" title="Edit" onClick={() => setEdit({ ...empty, ...j, notifySubscribers: false })}><Pencil size={14} /></button>
                  {j.isOpen && <button className="btn btn-light-outline btn-sm me-1" title="Email subscribers" onClick={async () => { const r = await api<{ message: string }>(`/jobs/${j.id}/notify`, { method: 'POST' }); setMsg(r.message); setTimeout(load, 3000); }}><Send size={14} /></button>}
                  <button className="btn btn-light-outline btn-sm text-danger" title="Delete" onClick={async () => { if (confirm(`Delete “${j.title}”?`)) { await api(`/jobs/${j.id}`, { method: 'DELETE' }); load(); } }}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div></div>
      )}
      {tab === 'apps' && (
        <div className="adm-card p-0"><div className="table-responsive"><table className="table adm-table mb-0">
          <thead><tr><th>Date</th><th>Candidate</th><th>Job</th><th>Resume</th><th>Status</th><th /></tr></thead>
          <tbody>
            {apps.length === 0 && <tr><td colSpan={6} className="text-muted-2">No applications yet.</td></tr>}
            {apps.map((a) => (
              <tr key={a.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{dt(a.createdAt)}</td>
                <td><strong>{a.name}</strong><br /><small><a href={`mailto:${a.email}`}>{a.email}</a> · <a href={`tel:${a.mobile}`}>{a.mobile}</a><br />{[a.experience, a.currentCompany].filter(Boolean).join(' · ')}</small>{a.message && <div className="text-muted-2" style={{ fontSize: '.8rem', maxWidth: 360, whiteSpace: 'pre-wrap' }}>{a.message}</div>}</td>
                <td>{a.jobTitle}</td>
                <td>{a.resumeFile ? <a className="btn btn-light-outline btn-sm" href={`/api/admin/applications/${a.id}/resume`}><Download size={14} /> {a.resumeName || 'Resume'}</a> : '—'}</td>
                <td><select className="form-select form-select-sm" value={a.status} onChange={async (e) => { await api(`/applications/${a.id}`, { method: 'PATCH', json: { status: e.target.value } }); load(); }}>{appStatus.map((s) => <option key={s}>{s}</option>)}</select></td>
                <td><button className="btn btn-light-outline btn-sm text-danger" onClick={async () => { if (confirm('Delete this application and its resume?')) { await api(`/applications/${a.id}`, { method: 'DELETE' }); load(); } }}><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table></div></div>
      )}
      {tab === 'subs' && (
        <div className="adm-card p-0"><div className="table-responsive"><table className="table adm-table mb-0">
          <thead><tr><th>Email</th><th>Name</th><th>Subscribed</th><th>Status</th><th /></tr></thead>
          <tbody>
            {subs.length === 0 && <tr><td colSpan={5} className="text-muted-2">No subscribers yet – visitors subscribe on the Careers page.</td></tr>}
            {subs.map((s) => (
              <tr key={s.id}><td>{s.email}</td><td>{s.name || '—'}</td><td>{dt(s.createdAt)}</td><td><span className={`pill ${s.active ? 'green' : 'gray'}`}>{s.active ? 'Active' : 'Unsubscribed'}</span></td>
                <td><button className="btn btn-light-outline btn-sm text-danger" onClick={async () => { if (confirm(`Remove ${s.email}?`)) { await api(`/subscribers/${s.id}`, { method: 'DELETE' }); load(); } }}><Trash2 size={14} /></button></td></tr>
            ))}
          </tbody>
        </table></div></div>
      )}
      {edit && (
        <div className="adm-drawer-wrap" onClick={() => setEdit(null)}>
          <aside className="adm-drawer" style={{ width: 'min(640px,100%)' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Job editor">
            <div className="d-flex justify-content-between mb-3"><h2 className="h4 m-0">{edit.id ? 'Edit job' : 'New job'}</h2><button className="btn btn-light-outline btn-sm" onClick={() => setEdit(null)} aria-label="Close"><X size={18} /></button></div>
            <div className="row g-3">
              {([['title', 'Job title *', 12], ['department', 'Department', 6], ['location', 'Location', 6], ['experience', 'Experience', 6], ['salary', 'Salary (optional)', 6]] as const).map(([k, l, w]) => (
                <div key={k} className={`col-md-${w}`}><label className="form-label" htmlFor={`j-${k}`}>{l}</label><input id={`j-${k}`} className="form-control" value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></div>
              ))}
              <div className="col-md-6"><label className="form-label" htmlFor="j-type">Job type</label><select id="j-type" className="form-select" value={edit.jobType} onChange={(e) => setEdit({ ...edit, jobType: e.target.value })}>{['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'].map((t) => <option key={t}>{t}</option>)}</select></div>
              <div className="col-md-6 d-flex align-items-end"><div className="form-check form-switch mb-2"><input className="form-check-input" type="checkbox" id="j-open" checked={edit.isOpen} onChange={(e) => setEdit({ ...edit, isOpen: e.target.checked })} /><label className="form-check-label" htmlFor="j-open">Open (visible on website)</label></div></div>
              <div className="col-12"><label className="form-label" htmlFor="j-sum">Short summary (shown in the alert email)</label><input id="j-sum" className="form-control" maxLength={300} value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} /></div>
              <div className="col-12"><label className="form-label" htmlFor="j-desc">Description & responsibilities</label><textarea id="j-desc" className="form-control" rows={7} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
              <div className="col-12"><label className="form-label" htmlFor="j-skills">Skills (comma separated)</label><input id="j-skills" className="form-control" value={edit.skills} onChange={(e) => setEdit({ ...edit, skills: e.target.value })} placeholder="C#, React, PostgreSQL, MikroTik" /></div>
              <div className="col-12"><div className="form-check form-switch"><input className="form-check-input" type="checkbox" id="j-notify" checked={edit.notifySubscribers} onChange={(e) => setEdit({ ...edit, notifySubscribers: e.target.checked })} /><label className="form-check-label" htmlFor="j-notify">Email this job to all {active} subscriber(s) now</label></div></div>
              <div className="col-12"><button className="btn btn-primary" onClick={saveJob} disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : <Save size={16} />} {edit.id ? 'Save job' : 'Publish job'}</button></div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
