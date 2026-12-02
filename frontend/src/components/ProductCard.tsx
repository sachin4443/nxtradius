import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle, CalendarCheck } from 'lucide-react';
import type { Product } from '../content/types';
import { categories, productImage } from '../content/products';
import { Icon } from './Icon';
import { PreviewMock } from './Mockups';

export function ProductCard({ p, delay = 0 }: { p: Product; delay?: number }) {
  const shot = p.screenshots[0];
  return (
    <article className="card-x hover p-card reveal" style={{ ['--d' as string]: `${delay}s` }}>
      <Link to={`/products/${p.slug}`} className="shot" aria-label={`${p.shortName} details`} tabIndex={-1}>
        {shot ? (
          <img src={productImage(p.slug, shot.file, true)} alt={`${p.shortName} – ${shot.caption}`} width={720} height={450} loading="lazy" decoding="async" />
        ) : (
          <div style={{ transform: 'scale(.86)', transformOrigin: 'top center' }}>
            <PreviewMock kind={p.preview!} compact />
          </div>
        )}
      </Link>
      <div className="body">
        <div className="d-flex align-items-center gap-3 mb-3">
          <span className="icon-tile" style={{ background: p.accent, color: '#fff' }}>
            <Icon name={p.icon} size={22} />
          </span>
          <div>
            <span className="chip blue">{categories[p.category].label}</span>
          </div>
        </div>
        <h3><Link to={`/products/${p.slug}`} className="text-reset">{p.name}</Link></h3>
        <p className="summary">{p.summary}</p>
        <ul className="check-list" style={{ fontSize: '.9rem' }}>
          {p.highlights.slice(0, 3).map((h) => (
            <li key={h}><span style={{ width: 6, height: 6, borderRadius: 3, background: p.accent, marginTop: 9, flex: 'none' }} /> <span style={{ fontSize: '.88rem' }}>{h}</span></li>
          ))}
        </ul>
        <div className="tech-row" aria-label="Technologies">
          {p.tech.slice(0, 4).map((t) => <span key={t}>{t}</span>)}
        </div>
        <div className="actions">
          <Link to={`/products/${p.slug}`} className="btn btn-primary btn-sm">View details <ArrowRight size={15} /></Link>
          <Link to={`/products/${p.slug}#demo`} className="btn btn-light-outline btn-sm"><PlayCircle size={15} /> {p.video ? 'Watch demo' : 'Preview'}</Link>
          <Link to={`/contact?product=${p.slug}&type=Request%20a%20Demo`} className="btn btn-light-outline btn-sm"><CalendarCheck size={15} /> Request demo</Link>
        </div>
      </div>
    </article>
  );
}
