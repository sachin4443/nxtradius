import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, MapPin, Clock, BellRing, Loader2, CheckCircle2, X, Upload, Send, Rocket, HeartHandshake, GraduationCap, Laptop, ChevronDown } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, SectionHead, PhotoSection, photo } from '../components/ui';

interface Job { id: number; slug: string; title: string; department: string; location: string; jobType: string; experience: string; salary: string; summary: string; description: string; skills: string; createdAt: string }

export default function Careers() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [apply, setApply] = useState<Job | 'general' | null>(null);
  const [sp] = useSearchParams();

  useEffect(() => {
    fetch('/api/jobs').then((r) => (r.ok ? r.json() : [])).then((j: Job[]) => {
      setJobs(j);
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h && j.some((x) => x.slug === h)) { setOpen(h); setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150); }
    }).catch(() => setJobs([]));
  }, []);

  return (
    <>
      <Seo
        title="Careers – Jobs at NXT RADIUS"
        description="Open positions at NXT RADIUS: software development, networking, support and sales. Apply online or subscribe to get an email when a new job is posted."
        path="/careers"
        jsonLd={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])}
      />
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { to: '/careers', label: 'Careers' }]} eyebrow="Careers" title={<>Build software that runs <span className="text-gradient">real networks and businesses</span></>}
        lead="Join a product team working on RADIUS, ISP billing, HR, ERP and more – real products, real customers, real impact." image="team-laptops">
        <div className="d-flex flex-wrap gap-2 mt-4">
          <a href="#openings" className="btn btn-orange btn-lg">View openings</a>
          <a href="#alerts" className="btn btn-ghost-white btn-lg"><BellRing size={18} /> Get job alerts</a>
        </div>
      </PageHero>

      {sp.get('unsubscribed') && <div className="container mt-4"><div className="alert alert-success mb-0">You have been unsubscribed from job alerts.</div></div>}

      <section className="section" id="openings">
        <div className="container">
          <SectionHead eyebrow="Open positions" title="Current openings" text="Click a job to read the details and apply. Don't see your role? Send a general application." />
          <div className="mx-auto" style={{ maxWidth: 980 }}>
            {jobs === null && <p className="text-center text-muted-2"><Loader2 className="spin" size={18} /> Loading jobs…</p>}
            {jobs?.length === 0 && (
              <div className="card-x card-pad text-center reveal">
                <span className="icon-3d mb-3" style={{ ['--c' as string]: 'var(--orange)' }}><Briefcase size={24} /></span>
                <h3 className="h5">No open positions right now</h3>
                <p className="text-muted-2">Subscribe below and you will get an email automatically as soon as a new job is posted – or send us a general application.</p>
                <button className="btn btn-primary" onClick={() => setApply('general')}>Send general application</button>
              </div>
            )}
            <div className="d-grid gap-3">
              {jobs?.map((j) => (
                <article key={j.id} id={j.slug} className={`card-x job-card${open === j.slug ? ' open' : ''}`}>
                  <button type="button" className="job-head" aria-expanded={open === j.slug} onClick={() => setOpen(open === j.slug ? null : j.slug)}>
                    <span className="icon-3d sm" style={{ ['--c' as string]: 'var(--blue)' }}><Briefcase size={20} /></span>
                    <span className="flex-grow-1 text-start">
                      <strong className="d-block">{j.title}</strong>
                      <span className="job-meta">
                        {j.department && <span><Laptop size={14} /> {j.department}</span>}
                        {j.location && <span><MapPin size={14} /> {j.location}</span>}
                        {j.jobType && <span><Clock size={14} /> {j.jobType}</span>}
                        {j.experience && <span><GraduationCap size={14} /> {j.experience}</span>}
                      </span>
                    </span>
                    <ChevronDown size={20} className="chev" />
                  </button>
                  {open === j.slug && (
                    <div className="job-body">
                      {j.summary && <p className="fw-semibold">{j.summary}</p>}
                      {j.description && <div className="job-desc">{j.description}</div>}
                      {j.skills && <div className="d-flex flex-wrap gap-2 my-3">{j.skills.split(',').map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="chip blue">{s}</span>)}</div>}
                      {j.salary && <p className="text-muted-2 mb-3">Salary: {j.salary}</p>}
                      <button className="btn btn-primary" onClick={() => setApply(j)}><Send size={16} /> Apply for this job</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {jobs && jobs.length > 0 && <p className="text-center mt-4"><button className="btn btn-light-outline" onClick={() => setApply('general')}>Send a general application</button></p>}
          </div>
        </div>
      </section>

      <PhotoSection image="high-five" className="section" id="alerts">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 reveal">
              <span className="eyebrow">Job alerts</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>Get an email the moment a new job opens</h2>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>Subscribe once – when we publish a vacancy, you receive the details automatically. Unsubscribe any time with one click.</p>
              <div className="d-flex flex-wrap gap-3 mt-3">
                {[[Rocket, 'Real products'], [HeartHandshake, 'Friendly team'], [GraduationCap, 'Learn & grow']].map(([I, t]) => { const C = I as typeof Rocket; return <span key={t as string} className="chip" style={{ padding: '8px 14px' }}><C size={15} /> {t as string}</span>; })}
              </div>
            </div>
            <div className="col-lg-6 reveal"><SubscribeForm /></div>
          </div>
        </div>
      </PhotoSection>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Life at NXT" title="Why work with us" />
          <div className="row g-4">
            {[['code-desk', 'Ship real software', 'Your code runs in ISPs, offices and warehouses – not in a drawer.'], ['team-meeting', 'Learn from engineers', 'Networking, .NET, React and product thinking from people who build every day.'], ['planning', 'Grow with the company', 'New products and new customers mean new responsibilities for you.']].map(([ph, t, d], i) => (
              <div key={t} className="col-md-4 reveal" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                <div className="svc-card"><div className="img"><img src={photo(ph, true)} alt="" loading="lazy" /></div><div className="body" style={{ paddingTop: 20 }}><h3>{t}</h3><p className="m-0">{d}</p></div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {apply && <ApplyModal job={apply === 'general' ? null : apply} onClose={() => setApply(null)} />}
    </>
  );
}

function SubscribeForm() {
  const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [hp, setHp] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle'); const [msg, setMsg] = useState('');
  const started = useRef(Date.now());
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setState('err'); setMsg('Please enter a valid email address.'); return; }
    setState('busy');
    try {
      const r = await fetch('/api/jobs/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name, website: hp, elapsedMs: Date.now() - started.current }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message ?? 'Please try again.');
      setState('ok'); setMsg(d.message ?? 'Subscribed!');
    } catch (ex) { setState('err'); setMsg((ex as Error).message); }
  };
  if (state === 'ok') return <div className="glass-card text-center" style={{ background: 'rgba(255,255,255,.96)', color: 'var(--ink)' }}><CheckCircle2 size={40} color="#16a34a" /><h3 className="h5 mt-2" style={{ color: 'var(--navy)' }}>You're subscribed!</h3><p className="text-muted-2 m-0">{msg}</p></div>;
  return (
    <form className="glass-card" style={{ background: 'rgba(255,255,255,.96)', color: 'var(--ink)' }} onSubmit={submit} noValidate>
      <h3 className="h5" style={{ color: 'var(--navy)' }}><BellRing size={18} /> Subscribe to job alerts</h3>
      <label className="form-label" htmlFor="sub-name">Name</label>
      <input id="sub-name" className="form-control mb-3" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" />
      <label className="form-label" htmlFor="sub-email">Email *</label>
      <input id="sub-email" type="email" className="form-control mb-3" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" required />
      <input className="hp-field" tabIndex={-1} aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} autoComplete="off" />
      {state === 'err' && <div className="alert alert-danger py-2">{msg}</div>}
      <button className="btn btn-primary w-100" disabled={state === 'busy'}>{state === 'busy' ? <Loader2 className="spin" size={17} /> : <BellRing size={17} />} Notify me about new jobs</button>
    </form>
  );
}

function ApplyModal({ job, onClose }: { job: Job | null; onClose: () => void }) {
  const [v, setV] = useState({ name: '', email: '', mobile: '', experience: '', currentCompany: '', message: '', website: '' });
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle'); const [msg, setMsg] = useState('');
  const started = useRef(Date.now());
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [onClose]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) er.email = 'Please enter a valid email.';
    if (!/^\d{7,15}$/.test(v.mobile.replace(/[\s()+-]/g, ''))) er.mobile = 'Please enter a valid mobile number.';
    if (file && !/\.(pdf|docx?)$/i.test(file.name)) er.resume = 'Resume must be a PDF or Word file.';
    if (file && file.size > 5 * 1024 * 1024) er.resume = 'Resume must be smaller than 5 MB.';
    setErrors(er); if (Object.keys(er).length) return;
    setState('busy'); setMsg('');
    const fd = new FormData();
    Object.entries(v).forEach(([k, x]) => fd.append(k, x));
    fd.append('elapsedMs', String(Date.now() - started.current));
    if (job) fd.append('jobId', String(job.id));
    if (file) fd.append('resume', file);
    try {
      const r = await fetch('/api/jobs/apply', { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (d.errors) setErrors(d.errors); throw new Error(d.message ?? 'Please try again.'); }
      setState('ok'); setMsg(d.message);
    } catch (ex) { setState('idle'); setMsg((ex as Error).message); }
  };
  const f = (k: keyof typeof v, label: string, type = 'text') => (
    <div className="col-sm-6"><label className="form-label" htmlFor={`ap-${k}`}>{label}</label><input id={`ap-${k}`} type={type} className={`form-control${errors[k] ? ' is-invalid' : ''}`} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} maxLength={200} />{errors[k] && <div className="invalid-feedback">{errors[k]}</div>}</div>
  );
  return (
    <div className="lightbox" style={{ alignItems: 'flex-start', overflowY: 'auto' }} onClick={onClose}>
      <form className="form-card" style={{ width: 'min(680px, 100%)', margin: '20px auto' }} onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate aria-label="Job application">
        <div className="d-flex justify-content-between align-items-start mb-3"><div><span className="eyebrow">Apply</span><h2 className="h4 mt-2 mb-0">{job ? job.title : 'General application'}</h2></div><button type="button" className="btn btn-light-outline btn-sm" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {state === 'ok' ? (<div className="text-center py-4"><CheckCircle2 size={48} color="#16a34a" /><h3 className="h5 mt-2">Application sent!</h3><p className="text-muted-2">{msg}</p><button type="button" className="btn btn-primary" onClick={onClose}>Close</button></div>) : (
          <div className="row g-3">
            {f('name', 'Full name *')}{f('email', 'Email *', 'email')}{f('mobile', 'Mobile *', 'tel')}{f('experience', 'Experience (e.g. 2 years)')}
            <div className="col-12">{f('currentCompany', 'Current company / college')}</div>
            <div className="col-12"><label className="form-label" htmlFor="ap-msg">Why are you a good fit?</label><textarea id="ap-msg" className="form-control" rows={4} maxLength={4000} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></div>
            <div className="col-12">
              <label className="form-label" htmlFor="ap-cv">Resume (PDF or Word, max 5 MB)</label>
              <label className={`upload-box${errors.resume ? ' bad' : ''}`} htmlFor="ap-cv"><Upload size={20} /> {file ? file.name : 'Choose a file'}</label>
              <input id="ap-cv" type="file" accept=".pdf,.doc,.docx" className="visually-hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              {errors.resume && <div className="invalid-feedback d-block">{errors.resume}</div>}
            </div>
            <input className="hp-field" tabIndex={-1} aria-hidden="true" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} autoComplete="off" />
            {msg && <div className="col-12"><div className="alert alert-danger mb-0">{msg}</div></div>}
            <div className="col-12"><button className="btn btn-primary btn-lg" disabled={state === 'busy'}>{state === 'busy' ? <Loader2 className="spin" size={18} /> : <Send size={18} />} Submit application</button></div>
          </div>
        )}
      </form>
    </div>
  );
}
