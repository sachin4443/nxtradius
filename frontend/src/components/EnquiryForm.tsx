import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Send, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { products } from '../content/products';
import { enquiryTypes } from '../content/site';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/+$/, '') ?? '';

export const productOptions = [
  ...products.map((p) => ({ value: p.slug, label: p.shortName })),
  { value: 'custom-software', label: 'Custom Software Development' },
  { value: 'business-automation', label: 'Business Automation' },
  { value: 'erp-development', label: 'ERP Development' },
  { value: 'franchise-partnership', label: 'Franchise / Partnership' },
  { value: 'not-sure', label: 'Not sure yet – advise me' },
];

interface Values {
  name: string;
  company: string;
  email: string;
  mobile: string;
  product: string;
  enquiryType: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
}

type Errors = Partial<Record<keyof Values, string>>;

export function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  else if (v.name.length > 100) e.name = 'Name is too long.';
  if (v.company.length > 150) e.company = 'Company name is too long.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  const digits = v.mobile.replace(/[\s()+-]/g, '');
  if (!/^\d{7,15}$/.test(digits)) e.mobile = 'Please enter a valid mobile number (7–15 digits).';
  if (!productOptions.some((o) => o.value === v.product)) e.product = 'Please choose a product.';
  if (!(enquiryTypes as readonly string[]).includes(v.enquiryType)) e.enquiryType = 'Please choose an enquiry type.';
  if (v.message.trim().length < 10) e.message = 'Please describe your requirement (at least 10 characters).';
  else if (v.message.length > 4000) e.message = 'Message is too long (max 4000 characters).';
  if (!v.consent) e.consent = 'Please agree so we can contact you.';
  return e;
}

export function EnquiryForm({ defaultProduct, defaultType, compact, id = 'enquiry' }: { defaultProduct?: string; defaultType?: string; compact?: boolean; id?: string }) {
  const [v, setV] = useState<Values>({
    name: '', company: '', email: '', mobile: '',
    product: defaultProduct && productOptions.some((o) => o.value === defaultProduct) ? defaultProduct : '',
    enquiryType: defaultType && (enquiryTypes as readonly string[]).includes(defaultType) ? defaultType : 'Request a Demo',
    message: '', consent: false, website: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [serverMsg, setServerMsg] = useState('');
  const startedAt = useRef(Date.now());

  useEffect(() => {
    setV((s) => ({
      ...s,
      product: defaultProduct && productOptions.some((o) => o.value === defaultProduct) ? defaultProduct : s.product,
      enquiryType: defaultType && (enquiryTypes as readonly string[]).includes(defaultType) ? defaultType : s.enquiryType,
    }));
  }, [defaultProduct, defaultType]);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate(v);
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setStatus('sending');
    setServerMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: v.name.trim(), company: v.company.trim(), email: v.email.trim(), mobile: v.mobile.trim(),
          product: v.product, productName: productOptions.find((o) => o.value === v.product)?.label ?? v.product,
          enquiryType: v.enquiryType, message: v.message.trim(), website: v.website,
          elapsedMs: Date.now() - startedAt.current, page: window.location.pathname,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string> };
      if (res.ok) {
        setStatus('ok');
        setServerMsg(data.message ?? '');
      } else {
        if (data.errors) setErrors(data.errors as Errors);
        setStatus('error');
        setServerMsg(
          res.status === 429
            ? 'You have sent several enquiries in a short time. Please wait a few minutes and try again.'
            : data.message ?? 'We could not send your enquiry right now. Please try again in a moment.',
        );
      }
    } catch {
      setStatus('error');
      setServerMsg('Network error – please check your connection and try again.');
    }
  };

  if (status === 'ok') {
    return (
      <div className="form-card text-center" role="status" aria-live="polite">
        <span className="icon-soft mb-3" style={{ background: '#e7f8ee', color: '#15803d', width: 60, height: 60 }}><CheckCircle2 size={30} /></span>
        <h3 className="h4">Thank you, {v.name.split(' ')[0]}!</h3>
        <p className="text-muted-2 mx-auto" style={{ maxWidth: 440 }}>
          {serverMsg || 'Your enquiry has reached our team. We usually reply within one business day.'} A confirmation has been sent to <strong>{v.email}</strong>.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap mt-3">
          <Link to="/products" className="btn btn-light-outline btn-sm">Explore more products</Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setStatus('idle'); startedAt.current = Date.now(); setV((s) => ({ ...s, message: '' })); }}>Send another enquiry</button>
        </div>
      </div>
    );
  }

  const field = (k: keyof Values) => ({
    id: `${id}-${k}`,
    name: k,
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${id}-${k}-err` : undefined,
  });
  const err = (k: keyof Values) => errors[k] && <div className="invalid-feedback d-block" id={`${id}-${k}-err`}>{errors[k]}</div>;

  return (
    <form className="form-card" onSubmit={submit} noValidate aria-label="Enquiry form">
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-name`}>Full name *</label>
          <input {...field('name')} className={`form-control${errors.name ? ' is-invalid' : ''}`} autoComplete="name" maxLength={100} value={v.name} onChange={(e) => set('name', e.target.value)} />
          {err('name')}
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-company`}>Company name</label>
          <input {...field('company')} className={`form-control${errors.company ? ' is-invalid' : ''}`} autoComplete="organization" maxLength={150} value={v.company} onChange={(e) => set('company', e.target.value)} />
          {err('company')}
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-email`}>Work email *</label>
          <input {...field('email')} type="email" inputMode="email" className={`form-control${errors.email ? ' is-invalid' : ''}`} autoComplete="email" maxLength={200} value={v.email} onChange={(e) => set('email', e.target.value)} />
          {err('email')}
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-mobile`}>Mobile number *</label>
          <input {...field('mobile')} type="tel" inputMode="tel" className={`form-control${errors.mobile ? ' is-invalid' : ''}`} autoComplete="tel" maxLength={20} placeholder="+91 98XXXXXXXX" value={v.mobile} onChange={(e) => set('mobile', e.target.value)} />
          {err('mobile')}
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-product`}>Product *</label>
          <select {...field('product')} className={`form-select${errors.product ? ' is-invalid' : ''}`} value={v.product} onChange={(e) => set('product', e.target.value)}>
            <option value="">Select a product…</option>
            {productOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {err('product')}
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor={`${id}-enquiryType`}>Enquiry type *</label>
          <select {...field('enquiryType')} className={`form-select${errors.enquiryType ? ' is-invalid' : ''}`} value={v.enquiryType} onChange={(e) => set('enquiryType', e.target.value)}>
            {enquiryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {err('enquiryType')}
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor={`${id}-message`}>Your requirement *</label>
          <textarea {...field('message')} className={`form-control${errors.message ? ' is-invalid' : ''}`} rows={compact ? 4 : 5} maxLength={4000} placeholder="Tell us about your business, number of users/subscribers, and what you would like to see in the demo." value={v.message} onChange={(e) => set('message', e.target.value)} />
          {err('message')}
        </div>
        {/* Honeypot – hidden from people, bots fill it in */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
        </div>
        <div className="col-12">
          <div className="form-check">
            <input {...field('consent')} type="checkbox" className={`form-check-input${errors.consent ? ' is-invalid' : ''}`} checked={v.consent} onChange={(e) => set('consent', e.target.checked)} />
            <label className="form-check-label" htmlFor={`${id}-consent`} style={{ fontSize: '.9rem' }}>
              I agree that NXT RADIUS may contact me by email or phone about this enquiry. See our <Link to="/privacy">privacy policy</Link>.
            </label>
            {err('consent')}
          </div>
        </div>
      </div>
      {status === 'error' && (
        <div className="alert alert-danger d-flex gap-2 align-items-start mt-3 mb-0" role="alert">
          <AlertTriangle size={18} className="flex-none mt-1" /> <span>{serverMsg}</span>
        </div>
      )}
      <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
        <button type="submit" className="btn btn-primary btn-lg" disabled={status === 'sending'}>
          {status === 'sending' ? <><Loader2 size={18} className="spin" /> Sending…</> : <>Send enquiry <Send size={17} /></>}
        </button>
        <span className="form-note">Your details go only to our sales team. We reply within one business day.</span>
      </div>
    </form>
  );
}
