import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowRight, ChevronRight } from 'lucide-react';
import { products } from '../content/products';
import { site } from '../content/site';
import { Icon } from './Icon';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    setMega(false);
    setMobile(false);
  }, [loc.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (setMega(false), setMobile(false));
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [mobile]);

  const hoverAt = useRef(0);
  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    hoverAt.current = Date.now();
    setMega(true);
  };
  const closeMega = () => {
    closeTimer.current = window.setTimeout(() => setMega(false), 160);
  };

  return (
    <>
      <header className={`site-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="container inner">
          <Link to="/" aria-label={`${site.name} home`} className="flex-none">
            <img src="/brand/logo-480.webp" alt={`${site.name} – ${site.tagline}`} className="brand-logo" width={120} height={40} />
          </Link>
          <nav aria-label="Main">
            <ul className="nav-links">
              <li><NavLink to="/" end>Home</NavLink></li>
              <li onMouseEnter={openMega} onMouseLeave={closeMega}>
                <button type="button" aria-expanded={mega} aria-controls="mega-products" onClick={() => setMega((v) => (Date.now() - hoverAt.current < 500 ? true : !v))}>
                  Products <ChevronDown size={16} />
                </button>
                <div id="mega-products" className={`mega${mega ? ' open' : ''}`}>
                  {products.map((p) => (
                    <Link key={p.slug} to={`/products/${p.slug}`}>
                      <span className="icon-3d" style={{ ['--c' as string]: p.accent }}>
                        <Icon name={p.icon} size={18} />
                      </span>
                      <span>
                        <strong>{p.shortName}</strong>
                        <span>{p.tagline}</span>
                      </span>
                    </Link>
                  ))}
                  <div className="mega-foot">
                    <span>Need something different? <Link to="/services" style={{ display: 'inline', padding: 0, color: 'var(--blue)', fontWeight: 700 }}>We build custom software & ERP.</Link></span>
                    <Link to="/products" className="link-arrow" style={{ padding: 0 }}>
                      All products <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </li>
              <li><NavLink to="/services">Services</NavLink></li>
              <li><NavLink to="/solutions">Solutions</NavLink></li>
              <li className="nav-drop">
                <button type="button" aria-haspopup="true">Company <ChevronDown size={16} /></button>
                <div className="drop">
                  <Link to="/about"><strong>About us</strong><span>Mission, vision & expertise</span></Link>
                  <Link to="/partners"><strong>Partners & franchise</strong><span>Sell NXT products with us</span></Link>
                  <Link to="/careers"><strong>Careers</strong><span>Open jobs & job alerts</span></Link>
                </div>
              </li>
              <li><NavLink to="/contact">Contact</NavLink></li>
            </ul>
          </nav>
          <div className="nav-cta">
            <Link to="/products" className="btn btn-light-outline btn-sm">Explore products</Link>
            <Link to="/contact?type=Request%20a%20Demo" className="btn btn-primary btn-sm">Request a demo</Link>
          </div>
          <button className="burger" type="button" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile((v) => !v)}>
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      <div id="mobile-menu" className={`mobile-menu${mobile ? ' open' : ''}`} aria-hidden={!mobile}>
        <nav aria-label="Mobile">
          <Link to="/">Home <ChevronRight size={18} /></Link>
          <Link to="/products">All products <ChevronRight size={18} /></Link>
          <div className="sub">
            {products.map((p) => (
              <Link key={p.slug} to={`/products/${p.slug}`}>
                <span className="d-inline-flex align-items-center gap-2">
                  <Icon name={p.icon} size={16} style={{ color: p.accent }} /> {p.shortName}
                </span>
                <ChevronRight size={16} />
              </Link>
            ))}
          </div>
          <Link to="/services">Services <ChevronRight size={18} /></Link>
          <Link to="/solutions">Solutions <ChevronRight size={18} /></Link>
          <Link to="/about">About us <ChevronRight size={18} /></Link>
          <Link to="/partners">Partners & franchise <ChevronRight size={18} /></Link>
          <Link to="/careers">Careers <ChevronRight size={18} /></Link>
          <Link to="/contact">Contact <ChevronRight size={18} /></Link>
        </nav>
        <Link to="/contact?type=Request%20a%20Demo" className="btn btn-primary w-100 mt-4" style={{ justifyContent: 'center', borderBottom: 0, color: '#fff' }}>
          Request a free demo
        </Link>
      </div>
    </>
  );
}
