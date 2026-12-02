import { useRef, useState, type FormEvent } from 'react';
import { Handshake, Store, Users, TrendingUp, Headphones, BadgeIndianRupee, Megaphone, GraduationCap, Loader2, CheckCircle2, Send } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, SectionHead, PhotoSection, ProcessSteps, CheckList, photo } from '../components/ui';
import { products } from '../content/products';

const models = [
  { icon: Store, c: '#1f5eff', title: 'Franchise partner', text: 'Represent NXT in your city or state: sell, deploy and support our products for local businesses and ISPs.' },
  { icon: Users, c: '#ea580c', title: 'Reseller / LCO partner', text: 'ISPs, LCOs and system integrators who resell NXT Radius, NXT Hotspot and other products to their customers.' },
  { icon: Megaphone, c: '#059669', title: 'Referral partner', text: 'Introduce customers to us and earn a referral commission on every closed deal.' },
  { icon: Handshake, c: '#7c3aed', title: 'Technology partner', text: 'Hardware vendors, hosting providers and agencies who integrate or bundle NXT software.' },
];
const benefits = [
  [BadgeIndianRupee, 'Attractive margins', 'Recurring revenue on licences, renewals and support.'],
  [GraduationCap, 'Training & certification', 'Product and technical training for your sales and support team.'],
  [Headphones, 'Engineering backup', 'Our engineers help with installation, router setup and escalations.'],
  [TrendingUp, 'Leads & marketing', 'Co-branded material, demo access and leads from your area.'],
] as const;

export default function Partners() {
  return (
    <>
      <Seo title="Become a Partner – Franchise, Reseller & Referral Programme" description="Partner with NXT RADIUS: franchise, reseller/LCO, referral and technology partnerships for ISP software, WiFi hotspot, payroll, ERP and more." path="/partners" jsonLd={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Partners', path: '/partners' }])} />
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { to: '/partners', label: 'Partners' }]} eyebrow="Partner programme" title={<>Grow your business with <span className="text-gradient">NXT products</span></>}
        lead="Become a franchise, reseller or referral partner for ISP software, WiFi hotspot, payroll, HR, ERP and more – and earn with every customer you bring." image="handshake">
        <a href="#partner-form" className="btn btn-orange btn-lg mt-4">Apply to become a partner</a>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Partnership models" title="Choose how you want to work with us" />
          <div className="row g-4">
            {models.map((m, i) => (
              <div key={m.title} className="col-md-6 col-xl-3 reveal" style={{ ['--d' as string]: `${i * 0.07}s` }}>
                <div className="card-x hover card-pad"><span className="icon-3d mb-3" style={{ ['--c' as string]: m.c }}><m.icon size={24} /></span><h3 className="h5">{m.title}</h3><p className="text-muted-2 m-0">{m.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PhotoSection image="presentation" className="section">
        <div className="container">
          <SectionHead eyebrow="Why partner with NXT" title="Everything you need to sell and support" />
          <div className="row g-4">
            {benefits.map(([I, t, d], i) => (
              <div key={t} className="col-md-6 col-xl-3 reveal" style={{ ['--d' as string]: `${i * 0.07}s` }}>
                <div className="glass-card"><span className="icon-3d sm mb-3" style={{ ['--c' as string]: '#60a5fa' }}><I size={20} /></span><h3 className="h5">{t}</h3><p className="m-0" style={{ color: '#c9d5f3' }}>{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </PhotoSection>

      <section className="section bg-soft">
        <div className="container">
          <SectionHead eyebrow="How it works" title="From application to first customer" />
          <ProcessSteps steps={[{ icon: 'Send', title: 'Apply', text: 'Share your business details in the form below.' }, { icon: 'PhoneCall', title: 'Discussion', text: 'We understand your market and agree the partnership model.' }, { icon: 'BookOpen', title: 'Onboarding', text: 'Agreement, training, demo access and sales material.' }, { icon: 'Rocket', title: 'Start selling', text: 'Close customers with our engineering team behind you.' }]} />
        </div>
      </section>

      <section className="section" id="partner-form">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5 reveal">
              <span className="eyebrow orange">Partner application</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>Tell us about your business</h2>
              <p className="text-muted-2">Our partnership team reviews every application and contacts you within two business days.</p>
              <CheckList items={['ISP and network businesses', 'IT / software resellers and system integrators', 'Consultants and agencies', 'Entrepreneurs starting a franchise']} />
              <div className="img-frame mt-4 d-none d-lg-block" style={{ aspectRatio: '16 / 10' }}><img src={photo('meeting-room', true)} alt="Partner meeting" loading="lazy" /></div>
            </div>
            <div className="col-lg-7 reveal"><PartnerForm /></div>
          </div>
        </div>
      </section>
    </>
  );
}

function PartnerForm() {
  const [v, setV] = useState({ name: '', company: '', email: '', mobile: '', city: '', state: '', model: 'Franchise partner', business: '', investment: 'Not decided', message: '', website: '' });
  const [interests, setInterests] = useState<string[]>(['NXT Radius']);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle'); const [msg, setMsg] = useState('');
  const started = useRef(Date.now());
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) er.email = 'Please enter a valid email.';
    if (!/^\d{7,15}$/.test(v.mobile.replace(/[\s()+-]/g, ''))) er.mobile = 'Please enter a valid mobile number.';
    if (v.city.trim().length < 2) er.city = 'Please enter your city.';
    setErrors(er); if (Object.keys(er).length) return;
    setState('busy'); setMsg('');
    const message = [`Partnership model: ${v.model}`, `Location: ${v.city}${v.state ? ', ' + v.state : ''}`, `Products of interest: ${interests.join(', ') || '-'}`, `Current business: ${v.business || '-'}`, `Investment capacity: ${v.investment}`, '', v.message || '(no additional message)'].join('\n');
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v.name, company: v.company, email: v.email, mobile: v.mobile, product: 'franchise-partnership', productName: 'Franchise / Partnership', enquiryType: 'Franchise / Partnership', message, website: v.website, elapsedMs: Date.now() - started.current, page: '/partners' }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (d.errors) setErrors(d.errors); throw new Error(d.message ?? 'Please try again.'); }
      setState('ok');
    } catch (ex) { setState('idle'); setMsg((ex as Error).message); }
  };
  if (state === 'ok') return <div className="form-card text-center"><CheckCircle2 size={52} color="#16a34a" /><h3 className="h4 mt-2">Thank you, {v.name.split(' ')[0]}!</h3><p className="text-muted-2">Your partner application has reached our team. We will contact you within two business days.</p></div>;
  const f = (k: keyof typeof v, label: string, type = 'text') => (<div className="col-md-6"><label className="form-label" htmlFor={`pa-${k}`}>{label}</label><input id={`pa-${k}`} type={type} className={`form-control${errors[k] ? ' is-invalid' : ''}`} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} maxLength={150} />{errors[k] && <div className="invalid-feedback">{errors[k]}</div>}</div>);
  const sel = (k: keyof typeof v, label: string, opts: string[]) => (<div className="col-md-6"><label className="form-label" htmlFor={`pa-${k}`}>{label}</label><select id={`pa-${k}`} className="form-select" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })}>{opts.map((o) => <option key={o}>{o}</option>)}</select></div>);
  return (
    <form className="form-card" onSubmit={submit} noValidate aria-label="Partner application">
      <div className="row g-3">
        {f('name', 'Full name *')}{f('company', 'Company / firm name')}{f('email', 'Email *', 'email')}{f('mobile', 'Mobile *', 'tel')}{f('city', 'City *')}{f('state', 'State')}
        {sel('model', 'Partnership type', ['Franchise partner', 'Reseller / LCO partner', 'Referral partner', 'Technology partner'])}
        {sel('investment', 'Investment capacity', ['Not decided', 'Below ₹1 lakh', '₹1–5 lakh', '₹5–10 lakh', 'Above ₹10 lakh'])}
        <div className="col-12"><label className="form-label" htmlFor="pa-business">Current business</label><input id="pa-business" className="form-control" value={v.business} onChange={(e) => setV({ ...v, business: e.target.value })} maxLength={200} placeholder="e.g. ISP with 2,000 users, IT reseller, consultant…" /></div>
        <div className="col-12">
          <span className="form-label d-block">Products you want to work with</span>
          <div className="d-flex flex-wrap gap-2">
            {products.map((p) => { const on = interests.includes(p.shortName); return <button type="button" key={p.slug} className={`chip${on ? ' blue' : ''}`} style={{ padding: '7px 13px', cursor: 'pointer' }} aria-pressed={on} onClick={() => setInterests(on ? interests.filter((x) => x !== p.shortName) : [...interests, p.shortName])}>{on ? '✓ ' : ''}{p.shortName}</button>; })}
          </div>
        </div>
        <div className="col-12"><label className="form-label" htmlFor="pa-msg">Anything else?</label><textarea id="pa-msg" className="form-control" rows={4} maxLength={2500} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></div>
        <input className="hp-field" tabIndex={-1} aria-hidden="true" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} autoComplete="off" />
        {msg && <div className="col-12"><div className="alert alert-danger mb-0">{msg}</div></div>}
        <div className="col-12"><button className="btn btn-primary btn-lg" disabled={state === 'busy'}>{state === 'busy' ? <Loader2 className="spin" size={18} /> : <Send size={18} />} Submit partner application</button></div>
      </div>
    </form>
  );
}
