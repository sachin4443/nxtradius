import { Link } from 'react-router-dom';
import { Mail, MapPin, ArrowRight } from 'lucide-react';
import { products } from '../content/products';
import { site, solutions } from '../content/site';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-4">
            <img src="/brand/logo-480.webp" alt={site.name} width={190} height={63} style={{ height: 'auto', width: 190 }} loading="lazy" />
            <p className="text-muted-2 mt-3 mb-4" style={{ maxWidth: 360, fontSize: '.95rem' }}>
              Ready-to-deploy software for ISPs, HR, payroll, inventory, e-commerce and growing businesses – plus custom development when you need something of your own.
            </p>
            <ul>
              <li><a href={`mailto:${site.email}`} className="d-inline-flex align-items-center gap-2"><Mail size={16} /> {site.email}</a></li>
              <li className="d-flex align-items-center gap-2 text-muted-2" style={{ fontSize: '.93rem' }}><MapPin size={16} /> India · serving clients worldwide</li>
            </ul>
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <h4>Products</h4>
            <ul>
              {products.map((p) => (
                <li key={p.slug}><Link to={`/products/${p.slug}`}>{p.shortName}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <h4>Solutions</h4>
            <ul>
              {solutions.slice(0, 7).map((s) => (
                <li key={s.slug}><Link to={`/solutions#${s.slug}`}>{s.title}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-4 col-lg-2">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/contact?type=Request%20a%20Demo">Request a demo</Link></li>
              <li><Link to="/contact?type=Customization">Custom development</Link></li>
              <li><Link to="/privacy">Privacy policy</Link></li>
            </ul>
            <Link to="/contact?type=Pricing%20Enquiry" className="btn btn-primary btn-sm mt-4">Get pricing <ArrowRight size={15} /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {site.name} · {site.tagline}. All rights reserved.</span>
          <span>Product names and screenshots shown are of software developed by {site.name}.</span>
        </div>
      </div>
    </footer>
  );
}
