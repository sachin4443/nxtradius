import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, CheckCircle2 } from 'lucide-react';
import type { Faq } from '../content/types';

export function BrowserFrame({ src, alt, url, eager }: { src: string; alt: string; url?: string; eager?: boolean }) {
  return (
    <div className="browser">
      <div className="browser-bar" aria-hidden="true">
        <i /> <i /> <i />
        {url && <span className="url">{url}</span>}
      </div>
      <img src={src} alt={alt} width={1440} height={900} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
    </div>
  );
}

export function SectionHead({ eyebrow, title, text, left, tone }: { eyebrow?: string; title: ReactNode; text?: ReactNode; left?: boolean; tone?: 'orange' | 'violet' }) {
  return (
    <div className={`section-head reveal${left ? ' left' : ''}`}>
      {eyebrow && <span className={`eyebrow${tone ? ' ' + tone : ''}`}>{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="check-list">
      {items.map((t) => (
        <li key={t}><CheckCircle2 size={17} /> <span>{t}</span></li>
      ))}
    </ul>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      {items.map((f, i) => (
        <div key={f.q} className={`faq-item${open === i ? ' open' : ''}`}>
          <h3 className="m-0" style={{ fontSize: 'inherit' }}>
            <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)}>
              {f.q} <Plus size={20} />
            </button>
          </h3>
          <div className="faq-body" id={`faq-${i}`} role="region">
            <div><p>{f.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CtaBand({ title, text, product }: { title?: string; text?: string; product?: string }) {
  const q = product ? `product=${product}&` : '';
  return (
    <section className="section-sm">
      <div className="container">
        <div className="dark-band reveal">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>{title ?? 'See the software working on your own use case'}</h2>
              <p className="mb-0" style={{ fontSize: '1.05rem' }}>
                {text ?? 'Tell us what you need. We will walk you through a live demo, share pricing and explain how we deploy and customise it for you.'}
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <Link to={`/contact?${q}type=Request%20a%20Demo`} className="btn btn-orange btn-lg">Request a demo <ArrowRight size={18} /></Link>
              <Link to={`/contact?${q}type=Pricing%20Enquiry`} className="btn btn-ghost-white btn-lg">Get pricing</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PageHero({ eyebrow, title, lead, crumbs, children }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; crumbs?: { to: string; label: string }[]; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <div className="container">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.to}>
                {i > 0 && <span aria-hidden="true">/ </span>}
                {i < crumbs.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
