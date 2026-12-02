import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, PlayCircle, Router, Wallet, Wifi, Activity } from 'lucide-react';
import { BrowserFrame } from './ui';

interface Slide {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  points: string[];
  primary: { to: string; label: string };
  secondary: { to: string; label: string };
  visual: ReactNode;
}

const DURATION = 7000;

const slides: Slide[] = [
  {
    eyebrow: 'NXT Radius · ISP billing & RADIUS',
    title: (
      <>
        Run your entire <span className="text-gradient">broadband business</span> from one RADIUS panel
      </>
    ),
    lead: 'Built-in RADIUS server, PPPoE subscribers, plans, resellers and online recharges – with live visibility of who is online right now.',
    points: ['Built-in RADIUS on UDP 1812/1813 – no FreeRADIUS', 'Expiry, suspension and speed changes applied live via CoA', 'Customer portal with Razorpay recharge'],
    primary: { to: '/products/nxt-radius', label: 'Explore NXT Radius' },
    secondary: { to: '/contact?product=nxt-radius&type=Request%20a%20Demo', label: 'Book a live demo' },
    visual: (
      <div className="stage">
        <div className="frame">
          <BrowserFrame src="/media/nxt-radius/dashboard.webp" url="app.nxtradius.com/dashboard" alt="NXT Radius dashboard with online subscribers, expiring users and recharges (demo data)" eager />
        </div>
        <div className="float-card a">
          <span className="lbl d-flex align-items-center gap-2"><span className="dot-live" /> Online now (RADIUS)</span>
          <strong>3,954</strong>
        </div>
        <div className="float-card b">
          <span className="lbl">Today’s recharges</span>
          <strong>₹52,340</strong>
        </div>
      </div>
    ),
  },
  {
    eyebrow: 'MikroTik & Cisco NAS',
    title: (
      <>
        <span className="text-gradient">MikroTik and Cisco</span> routers, configured from the panel
      </>
    ),
    lead: 'Detect the router, review the generated configuration and push it – AAA, RADIUS, CoA, IP pools and a speed profile per package.',
    points: ['RouterOS API for MikroTik', 'IOS, IOS-XE and IOS-XR over SSH for Cisco', 'Live traffic, ping and SNMP interface graphs'],
    primary: { to: '/products/nxt-radius#features', label: 'See NAS features' },
    secondary: { to: '/contact?product=nxt-radius&type=Technical%20Support', label: 'Talk to an engineer' },
    visual: (
      <div className="stage">
        <div className="frame">
          <BrowserFrame src="/media/nxt-radius/nas-mikrotik-cisco.webp" url="app.nxtradius.com/networking/nas" alt="NAS management listing MikroTik and Cisco routers with RADIUS status" />
        </div>
        <div className="float-card a">
          <span className="lbl d-flex align-items-center gap-2"><Router size={15} /> Cisco ASR1001-X</span>
          <strong style={{ fontSize: '.95rem' }}>IOS-XE · CoA ready</strong>
        </div>
        <div className="float-card b">
          <span className="lbl d-flex align-items-center gap-2"><Activity size={15} /> MikroTik CCR</span>
          <strong style={{ fontSize: '.95rem' }}>RADIUS configured</strong>
        </div>
      </div>
    ),
  },
  {
    eyebrow: 'Resellers · Wallets · Customer portal',
    title: (
      <>
        Grow with <span className="text-gradient">resellers and LCOs</span> – without losing control
      </>
    ),
    lead: 'Every site gets its own admin and prepaid wallet. Subscribers recharge themselves online, and every rupee shows up in wallet transactions.',
    points: ['Multi-level sites and child sites', 'Wallet top-up, debit and transfer', 'Digital CAF with documents and PDF'],
    primary: { to: '/products/nxt-radius#modules', label: 'View modules' },
    secondary: { to: '/contact?product=nxt-radius&type=Pricing%20Enquiry', label: 'Get pricing' },
    visual: (
      <div className="stage">
        <div className="frame">
          <BrowserFrame src="/media/nxt-radius/subscribers.webp" url="app.nxtradius.com/subscribers" alt="Subscriber management with PPPoE status, packages and expiry (demo data)" />
        </div>
        <div className="float-card a">
          <span className="lbl d-flex align-items-center gap-2"><Wallet size={15} /> Karol Bagh LCO</span>
          <strong>₹41,900</strong>
        </div>
        <div className="float-card c">
          <span className="lbl">Expiring in 7 days</span>
          <strong>212</strong>
        </div>
      </div>
    ),
  },
  {
    eyebrow: 'One company · Nine ready products',
    title: (
      <>
        Software for <span className="text-gradient">every part</span> of your business
      </>
    ),
    lead: 'WiFi hotspot, ISP sales CRM, payroll & HRMS, inventory ERP, task management, e-commerce – ready to deploy and customised to fit.',
    points: ['Ready products you can see today', 'Your branding, your server', 'Custom development when you need more'],
    primary: { to: '/products', label: 'Explore all products' },
    secondary: { to: '/contact?type=Request%20a%20Demo', label: 'Request a free demo' },
    visual: (
      <div className="stage">
        <div className="frame">
          <BrowserFrame src="/media/nxt-inventory/dashboard.webp" url="NXT Inventory · organisation dashboard" alt="NXT Inventory ERP dashboard" />
        </div>
        <div className="float-card c" style={{ padding: 0, overflow: 'hidden', width: 130, right: '-6px', bottom: '-6px' }}>
          <img src="/media/nxt-hotspot/captive-portal-sm.webp" alt="NXT Hotspot captive portal on a phone" width={130} height={281} style={{ display: 'block', width: 130, height: 'auto' }} />
        </div>
        <div className="float-card b">
          <span className="lbl d-flex align-items-center gap-2"><Wifi size={15} /> Guest WiFi</span>
          <strong style={{ fontSize: '.95rem' }}>OTP · Room · Voucher</strong>
        </div>
      </div>
    ),
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), []);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = window.setTimeout(() => go(i + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [i, paused, go]);

  return (
    <section
      className={`hero${paused ? ' paused' : ''}`}
      aria-roledescription="carousel"
      aria-label="NXT RADIUS highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }}
    >
      <div className="container hero-inner">
        {slides.map((s, idx) => (
          <div key={idx} className={`slide${idx === i ? ' active' : ''}`} role="group" aria-roledescription="slide" aria-label={`${idx + 1} of ${slides.length}`} aria-hidden={idx !== i}>
            <div className="row align-items-center g-4 g-lg-5 w-100 mx-0">
              <div className="col-lg-6 copy px-0 pe-lg-4">
                <span className="eyebrow">{s.eyebrow}</span>
                {idx === 0 ? <h1>{s.title}</h1> : <h2 className="h1" style={{ lineHeight: 1.08, margin: '18px 0' }}>{s.title}</h2>}
                <p className="lead">{s.lead}</p>
                <ul className="hero-points">
                  {s.points.map((p) => (
                    <li key={p}><CheckCircle2 size={18} /> {p}</li>
                  ))}
                </ul>
                <div className="d-flex flex-wrap gap-2">
                  <Link to={s.primary.to} className="btn btn-primary btn-lg" tabIndex={idx === i ? 0 : -1}>
                    {s.primary.label} <ArrowRight size={18} />
                  </Link>
                  <Link to={s.secondary.to} className="btn btn-light-outline btn-lg" tabIndex={idx === i ? 0 : -1}>
                    <PlayCircle size={18} /> {s.secondary.label}
                  </Link>
                </div>
              </div>
              <div className="col-lg-6 px-0">{s.visual}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="hero-controls">
        <div className="container">
          <button type="button" className="hero-arrow" aria-label="Previous slide" onClick={() => go(i - 1)}><ChevronLeft size={18} /></button>
          <div className="hero-dots">
            {slides.map((_, idx) => (
              <button key={idx} type="button" className={idx === i ? 'on' : ''} style={{ ['--dur' as string]: `${DURATION}ms` }} aria-label={`Go to slide ${idx + 1}`} aria-current={idx === i} onClick={() => go(idx)} />
            ))}
          </div>
          <button type="button" className="hero-arrow" aria-label="Next slide" onClick={() => go(i + 1)}><ChevronRight size={18} /></button>
          <span className="slide-count">0{i + 1} / 0{slides.length}</span>
        </div>
      </div>
    </section>
  );
}
