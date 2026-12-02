import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Mail, MapPin, ShieldCheck, Server, Headphones } from 'lucide-react';
import { Linkedin, Facebook, Instagram, Youtube, XLogo } from './SocialIcons';
import { products } from '../content/products';
import { services } from '../content/services';
import { solutions } from '../content/site';
import { useSiteSettings } from '../site/settings';

export function Footer() {
  const year = new Date().getFullYear();
  const { company: c } = useSiteSettings();
  const social = [
    [c.linkedIn, Linkedin, 'LinkedIn'], [c.facebook, Facebook, 'Facebook'], [c.instagram, Instagram, 'Instagram'], [c.youTube, Youtube, 'YouTube'], [c.x, XLogo, 'X'],
  ].filter(([u]) => u) as [string, () => React.JSX.Element, string][];

  return (
    <footer className="site-footer">
      <div className="ft-bg" aria-hidden="true" />
      <div className="ft-grid" aria-hidden="true" />
      <div className="container">
        <div className="ft-cta d-flex flex-wrap gap-4 align-items-center justify-content-between">
          <div>
            <h2>Ready to see the software in action?</h2>
            <p className="mb-0 mt-2" style={{ opacity: 0.85 }}>Book a free live demo – we reply within one business day.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/contact?type=Request%20a%20Demo" className="btn btn-orange btn-lg">Request a demo <ArrowRight size={18} /></Link>
            <Link to="/contact?type=Pricing%20Enquiry" className="btn btn-ghost-white btn-lg">Get pricing</Link>
          </div>
        </div>

        <div className="ft-main row g-5">
          <div className="col-lg-4 col-xl-3">
            <span className="ft-logo"><img src="/brand/logo-480.webp" alt={c.name} width={180} height={60} style={{ width: 180, height: 'auto', display: 'block' }} loading="lazy" /></span>
            <p className="mt-3" style={{ fontSize: '.95rem', maxWidth: 360 }}>
              Ready-to-deploy software for ISPs, HR, payroll, inventory and e-commerce – plus custom software and ERP development for growing businesses.
            </p>
            <ul style={{ gap: 8 }}>
              {c.publicPhone && <li><a href={`tel:${c.publicPhone.replace(/[^\d+]/g, '')}`}><Phone size={15} /> {c.publicPhone}</a></li>}
              {c.publicEmail && <li><a href={`mailto:${c.publicEmail}`}><Mail size={15} /> {c.publicEmail}</a></li>}
              {c.address && <li className="d-flex gap-2" style={{ fontSize: '.93rem' }}><MapPin size={15} className="flex-none mt-1" /> {c.address}</li>}
            </ul>
            {social.length > 0 && (
              <div className="ft-social">
                {social.map(([u, I, label]) => <a key={label} href={u} target="_blank" rel="noopener noreferrer" aria-label={label}><I /></a>)}
              </div>
            )}
            <div className="ft-badges">
              <span><ShieldCheck size={14} /> Secure by design</span>
              <span><Server size={14} /> Your server, your data</span>
              <span><Headphones size={14} /> Direct support</span>
            </div>
          </div>
          <div className="col-6 col-md-3 col-xl-2 offset-xl-1">
            <h4>Products</h4>
            <ul>{products.map((p) => <li key={p.slug}><Link to={`/products/${p.slug}`}>{p.shortName}</Link></li>)}</ul>
          </div>
          <div className="col-6 col-md-3 col-xl-2">
            <h4>Services</h4>
            <ul>{services.slice(0, 8).map((s) => <li key={s.slug}><Link to={`/services#${s.slug}`}>{s.title.replace(' Development', '')}</Link></li>)}</ul>
          </div>
          <div className="col-6 col-md-3 col-xl-2">
            <h4>Solutions</h4>
            <ul>{solutions.map((s) => <li key={s.slug}><Link to={`/solutions#${s.slug}`}>{s.title}</Link></li>)}</ul>
          </div>
          <div className="col-6 col-md-3 col-xl-2">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/partners">Partners & franchise</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/contact?type=Customization">Custom development</Link></li>
              <li><Link to="/privacy">Privacy policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} {c.name} · {c.tagline}. All rights reserved.</span>
          <span className="d-flex gap-3 flex-wrap"><Link to="/privacy">Privacy</Link><Link to="/contact">Support</Link><Link to="/products">Products</Link></span>
        </div>
      </div>
    </footer>
  );
}
