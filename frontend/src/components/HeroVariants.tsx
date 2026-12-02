import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle, CheckCircle2, Router, Activity, Wallet } from 'lucide-react';
import { BrowserFrame, photo } from './ui';

/** Hero layout "centered": headline in the middle, real dashboard rising from below. */
export function HeroCentered() {
  return (
    <section className="hero-centered">
      <div className="container">
        <span className="eyebrow">NXT Radius · ISP billing & RADIUS · MikroTik & Cisco</span>
        <h2 className="h1">Run your entire <span className="text-gradient">broadband business</span> from one RADIUS panel</h2>
        <p className="lead">Built-in RADIUS server, PPPoE subscribers, plans, resellers, wallets and online recharges – plus HR, payroll, inventory and custom software for every other part of your business.</p>
        <div className="d-flex flex-wrap gap-2 justify-content-center mt-4">
          <Link to="/products" className="btn btn-primary btn-lg">Explore our products <ArrowRight size={18} /></Link>
          <Link to="/contact?type=Request%20a%20Demo" className="btn btn-light-outline btn-lg"><PlayCircle size={18} /> Request a free demo</Link>
        </div>
        <div className="shot">
          <BrowserFrame src="/media/nxt-radius/dashboard.webp" url="app.nxtradius.com/dashboard" alt="NXT Radius dashboard (demo data)" />
          <div className="float-card a" style={{ left: '-10px', bottom: '22%' }}><span className="lbl d-flex align-items-center gap-2"><span className="dot-live" /> Online now</span><strong>3,954</strong></div>
          <div className="float-card b" style={{ right: '-10px', top: '18%' }}><span className="lbl d-flex align-items-center gap-2"><Router size={15} /> Cisco + MikroTik</span><strong style={{ fontSize: '.95rem' }}>CoA ready</strong></div>
        </div>
      </div>
    </section>
  );
}

/** Hero layout "dark": full-width network photo with overlay. */
export function HeroDark() {
  return (
    <section className="hero-dark">
      <div className="ph-bg" style={{ backgroundImage: `url(${photo('network-cables')})` }} aria-hidden="true" />
      <div className="container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <span className="eyebrow">NXT Radius · built for ISPs</span>
            <h2 className="h1">The RADIUS & billing platform your <span style={{ color: 'var(--orange)' }}>network</span> deserves</h2>
            <p className="lead">PPPoE authentication, MikroTik and Cisco automation, resellers, wallets and self-care – in one panel, on your own server.</p>
            <ul className="hero-points">
              {['Built-in RADIUS – no FreeRADIUS', 'Live speed changes via CoA', 'Customer portal with online recharge'].map((t) => <li key={t}><CheckCircle2 size={18} /> {t}</li>)}
            </ul>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/products/nxt-radius" className="btn btn-orange btn-lg">Explore NXT Radius <ArrowRight size={18} /></Link>
              <Link to="/contact?product=nxt-radius&type=Request%20a%20Demo" className="btn btn-ghost-white btn-lg"><PlayCircle size={18} /> Book a demo</Link>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="stage">
              <BrowserFrame src="/media/nxt-radius/subscribers.webp" url="app.nxtradius.com/subscribers" alt="NXT Radius subscriber management (demo data)" />
              <div className="float-card a"><span className="lbl d-flex align-items-center gap-2"><Wallet size={15} /> Today’s recharges</span><strong>₹52,340</strong></div>
              <div className="float-card b"><span className="lbl d-flex align-items-center gap-2"><Activity size={15} /> NAS online</span><strong>4 / 5</strong></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
