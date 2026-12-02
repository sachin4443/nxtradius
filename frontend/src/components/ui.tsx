import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, CheckCircle2 } from 'lucide-react';
import { Icon } from './Icon';
import type { Service } from '../content/services';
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

export const photo = (name: string, small = false) => `/media/photos/${name}${small ? '-sm' : ''}.webp`;

export function PageHero({ eyebrow, title, lead, crumbs, children, image }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; crumbs?: { to: string; label: string }[]; children?: ReactNode; image?: string }) {
  return (
    <section className={`page-hero${image ? ' has-photo' : ''}`}>
      {image && <div className="ph-bg" style={{ backgroundImage: `url(${photo(image)})` }} aria-hidden="true" />}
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

/** Section with a background photo and a colour overlay (photos can be switched off in the admin panel). */
export function PhotoSection({ image, tone = 'dark', className = '', id, children }: { image: string; tone?: 'dark' | 'light'; className?: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={`photo-section ${tone} reveal-bg ${className}`}>
      <div className="ph-bg" style={{ backgroundImage: `url(${photo(image)})` }} aria-hidden="true" />
      <div className="ph-overlay" aria-hidden="true" />
      {children}
    </section>
  );
}

export function ServiceCard({ s, delay = 0 }: { s: Service; delay?: number }) {
  return (
    <Link to={`/services#${s.slug}`} className="svc-card text-reset reveal" style={{ ['--d' as string]: `${delay}s` }}>
      <div className="img">
        <img src={photo(s.photo, true)} alt={s.title} loading="lazy" width={800} height={500} />
        <span className="icon-3d" style={{ ['--c' as string]: s.color }}><Icon name={s.icon} size={24} /></span>
      </div>
      <div className="body">
        <h3>{s.title}</h3>
        <p className="mb-3">{s.short}</p>
        <span className="link-arrow mt-auto" style={{ color: s.color, fontSize: '.88rem' }}>Learn more <ArrowRight size={15} /></span>
      </div>
    </Link>
  );
}

export function ProcessSteps({ steps }: { steps: { icon: string; title: string; text: string }[] }) {
  return (
    <div className="process">
      {steps.map((st, i) => (
        <div key={st.title} className="process-step reveal" style={{ ['--d' as string]: `${(i % 4) * 0.08}s` }}>
          <div className="bubble">
            <span className="icon-3d" style={{ ['--c' as string]: ['#1f5eff', '#7c3aed', '#0891b2', '#ea580c', '#059669', '#db2777', '#4f46e5'][i % 7] }}><Icon name={st.icon} size={26} /></span>
            <span className="num">{i + 1}</span>
          </div>
          <h3>{st.title}</h3>
          <p>{st.text}</p>
        </div>
      ))}
    </div>
  );
}
