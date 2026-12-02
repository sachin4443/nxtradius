import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Users, Router, ShieldCheck, BarChart3, Code2, Rocket, Lock,
  Workflow, Gauge, Wallet, FileText, Activity, PlayCircle, Award, CheckCircle2, Clock,
} from 'lucide-react';
import { HeroSlider } from '../components/HeroSlider';
import { HeroCentered, HeroDark } from '../components/HeroVariants';
import { Seo, organizationLd } from '../components/Seo';
import { SectionHead, CheckList, CtaBand, BrowserFrame, PhotoSection, ServiceCard, ProcessSteps, photo } from '../components/ui';
import { ProductCard } from '../components/ProductCard';
import { SessionsMock, PlansMock, ResellerMock, TrafficMock, LogsMock, PortalMock } from '../components/Mockups';
import { CountUp } from '../components/Extras';
import { useSiteSettings } from '../site/settings';
import { EnquiryForm } from '../components/EnquiryForm';
import { Icon } from '../components/Icon';
import { products, productImage } from '../content/products';
import { services, process } from '../content/services';
import { site, solutions } from '../content/site';

const radiusCards = [
  { icon: Router, color: '#2563eb', title: 'PPPoE RADIUS authentication', text: 'Every login is checked against the subscriber, plan, expiry and MAC/static-IP rules – and every session is accounted.', points: ['Built-in server on UDP 1812/1813', 'Accept/reject log with reasons', 'Live RADIUS terminal'], mock: <SessionsMock /> },
  { icon: Gauge, color: '#ea580c', title: 'Plans & speed control', text: 'Home and business packages with speed, validity and price. Changes reach the router through CoA.', points: ['Upload / download speed per plan', 'Cisco QoS policy per package speed', 'Package history per subscriber'], mock: <PlansMock /> },
  { icon: Users, color: '#16a34a', title: 'Resellers, LCOs & wallets', text: 'Give every partner a login and prepaid wallet. They recharge their customers; you keep control.', points: ['Multi-level sites and child sites', 'Top-up, debit and transfer', 'Partners see only their subscribers'], mock: <ResellerMock /> },
  { icon: Activity, color: '#0891b2', title: 'Live monitoring', text: 'See who is online per NAS, live interface traffic, real-time subscriber speed and login rejects.', points: ['Live users by NAS', 'SNMP interface graphs', 'Expiring today / tomorrow / 7 days'], mock: <TrafficMock /> },
  { icon: FileText, color: '#7c3aed', title: 'Syslog & logs management', text: 'A built-in syslog listener collects router logs (NAT and more) per company, next to RADIUS authentication, accounting and audit logs.', points: ['Syslog listener on UDP 514, folder per company', 'RADIUS auth log with accept/reject reasons', 'Audit log of every admin change'], mock: <LogsMock /> },
  { icon: Wallet, color: '#db2777', title: 'Customer portal & payments', text: 'Subscribers log in with their PPPoE details to see plan, expiry and usage, and recharge online – the expiry extends instantly.', points: ['30-day usage and live session', 'Razorpay: UPI, cards, net banking', 'Wallet credit/debit per site'], mock: <PortalMock /> },
];

const why = [
  { icon: 'Rocket', c: '#1f5eff', title: 'Ready products, not promises', text: 'Every product on this site is already built and can be demonstrated live.' },
  { icon: 'Layers', c: '#7c3aed', title: 'Customised to fit', text: 'Fields, workflows, reports and branding adapted to the way you work.' },
  { icon: 'Server', c: '#0891b2', title: 'Your server, your data', text: 'Deploy on your own server or cloud – no lock-in to our hosting.' },
  { icon: 'Lock', c: '#059669', title: 'Security built in', text: 'Role-based access, audit logs, 2FA options and encrypted secrets.' },
  { icon: 'Headphones', c: '#ea580c', title: 'Direct engineering support', text: 'You talk to the people who build the software – set-up to go-live.' },
  { icon: 'Code2', c: '#db2777', title: 'Modern, maintainable stack', text: 'Proven enterprise technology with a long future.' },
];

const techGroups = [
  { icon: 'Cpu', c: '#60a5fa', title: 'Backend', items: ['ASP.NET Core', 'C# / .NET', 'Node.js', 'REST APIs', 'Real-time (SignalR)'] },
  { icon: 'Globe2', c: '#a78bfa', title: 'Frontend & mobile', items: ['React + TypeScript', 'Next.js', 'Blazor', 'PWA', 'Android'] },
  { icon: 'Database', c: '#34d399', title: 'Data', items: ['PostgreSQL', 'SQL Server', 'Entity Framework', 'Reporting & Excel'] },
  { icon: 'Router', c: '#22d3ee', title: 'Networking', items: ['RADIUS (RFC 2865/2866/5176)', 'MikroTik RouterOS', 'Cisco IOS / IOS-XE / IOS-XR', 'SNMP & Syslog'] },
  { icon: 'Workflow', c: '#fbbf24', title: 'Integrations', items: ['Razorpay & UPI', 'SMS gateways', 'SMTP email', 'Tally'] },
  { icon: 'ShieldCheck', c: '#f472b6', title: 'Security', items: ['JWT & refresh tokens', 'TOTP 2FA', 'AES-GCM encryption', 'Audit trails'] },
];

const integrations = ['MikroTik RouterOS', 'Cisco IOS · IOS-XE · IOS-XR', 'Razorpay', 'UPI & cards', 'Tally', 'SMS gateways', 'Excel import / export', 'Android & iPhone (PWA)', 'SNMP monitoring', 'Email automation'];

const showcase = ['nxt-radius', 'nxt-hotspot', 'nxt-inventory', 'nxt-tasks', 'nxt-lifevault'];

export default function Home() {
  const [tab, setTab] = useState(showcase[0]);
  const active = products.find((p) => p.slug === tab)!;
  const others = products.filter((p) => !p.flagship);
  const { stats } = useSiteSettings();

  return (
    <>
      <Seo
        title="NXT RADIUS – ISP Billing & RADIUS Software, ERP, HR, Payroll & Custom Software"
        description="NXT RADIUS builds ready-to-deploy software: ISP billing & RADIUS for MikroTik and Cisco, WiFi hotspot, ISP CRM, payroll & HRMS, inventory ERP, task management, e-commerce, custom software and ERP development."
        keywords="ISP billing software, RADIUS software, MikroTik RADIUS, Cisco PPPoE, WiFi hotspot software, payroll software, ERP development, custom software development India"
        path="/"
        jsonLd={[organizationLd, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }]}
      />
      <h1 className="visually-hidden">NXT RADIUS – ISP billing & RADIUS software, ERP, HR & payroll products and custom software development</h1>
      <div className="hero-variant v-slider"><HeroSlider /></div>
      <div className="hero-variant v-centered"><HeroCentered /></div>
      <div className="hero-variant v-dark"><HeroDark /></div>

      {/* Integrations marquee */}
      <section style={{ padding: '30px 0', borderBottom: '1px solid var(--line)', background: 'var(--bg)' }}>
        <div className="container">
          <p className="text-center text-muted-2 fw-bold mb-3" style={{ fontSize: '.78rem', letterSpacing: '.14em', textTransform: 'uppercase' }}>Works with the platforms your business already runs on</p>
          <div className="marquee" aria-label="Integrations">
            <div className="marquee-track">
              {[...integrations, ...integrations].map((t, i) => (
                <span key={i} className="d-inline-flex align-items-center gap-2 fw-semibold" style={{ color: '#7d89a6', fontSize: '1.02rem', whiteSpace: 'nowrap' }} aria-hidden={i >= integrations.length}>
                  <CheckCircle2 size={16} style={{ color: 'var(--blue)' }} /> {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats on photo */}
      <PhotoSection image="earth-network" className="section-sm">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-4 reveal">
              <span className="eyebrow">NXT RADIUS in numbers</span>
              <h2 className="mt-3 mb-2" style={{ fontSize: 'clamp(1.6rem,2.8vw,2.2rem)' }}>One technology partner for your whole business</h2>
              <p className="text-muted-2 m-0">Network software, business software and custom development – from the same team.</p>
            </div>
            <div className="col-lg-8">
              <div className="row g-3">
                {stats.map((st, i) => (
                  <div key={st.label + i} className={`col-6 ${stats.length > 4 ? 'col-md-4' : 'col-md-3'} reveal`} style={{ ['--d' as string]: `${i * 0.08}s` }}>
                    <div className="glass-card text-center" style={{ padding: 20 }}>
                      <Icon name={st.icon} size={24} style={{ color: '#7fb1ff' }} />
                      <strong className="d-block mt-2" style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.8rem,3vw,2.4rem)', color: '#fff', lineHeight: 1.1 }}><CountUp to={st.value} suffix={st.suffix} /></strong>
                      <span style={{ fontSize: '.84rem', color: '#c4d0ee', fontWeight: 600 }}>{st.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PhotoSection>

      {/* RADIUS spotlight */}
      <section className="section bg-soft" id="radius">
        <div className="container">
          <SectionHead
            eyebrow="Flagship · NXT Radius"
            title={<>Subscribers, plans, routers and partners – <span className="text-gradient">in one ISP panel</span></>}
            text="NXT Radius combines a RADIUS server, subscriber billing, NAS automation and reseller management, so broadband operators stop juggling five tools."
          />
          <div className="row g-4">
            {radiusCards.map((c, i) => (
              <div key={c.title} className="col-md-6 col-xl-4 reveal" style={{ ['--d' as string]: `${(i % 3) * 0.07}s` }}>
                <div className="card-x hover d-flex flex-column" style={{ padding: 22 }}>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="icon-3d sm" style={{ ['--c' as string]: c.color }}><c.icon size={20} /></span>
                    <h3 className="h6 m-0" style={{ fontSize: '1.02rem' }}>{c.title}</h3>
                  </div>
                  <p className="text-muted-2" style={{ fontSize: '.9rem' }}>{c.text}</p>
                  <ul className="check-list mb-4" style={{ gap: 6 }}>
                    {c.points.map((p) => <li key={p} style={{ fontSize: '.85rem' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--orange)', marginTop: 9, flex: 'none' }} /> {p}</li>)}
                  </ul>
                  <div className="mt-auto">{c.mock}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="card-x mt-5 reveal" style={{ padding: 'clamp(20px,4vw,40px)' }}>
            <div className="text-center mb-4">
              <span className="eyebrow orange">How it fits into your network</span>
              <h3 className="mt-3 mb-0" style={{ fontSize: 'clamp(1.3rem,2.4vw,1.8rem)' }}>From a PPPoE dial-in to a paid invoice</h3>
            </div>
            <div className="flow">
              {[
                [Users, 'Subscriber', 'Dials PPPoE or opens the hotspot portal'],
                [Router, 'MikroTik / Cisco NAS', 'Sends Access-Request and accounting'],
                [ShieldCheck, 'NXT Radius AAA', 'Checks plan, expiry, MAC and wallet'],
                [Wallet, 'Billing & wallets', 'Recharges, renewals, reseller debits'],
                [FileText, 'Reports & logs', 'Usage, collections, auth and audit logs'],
              ].map(([I, t, d]) => {
                const C = I as typeof Users;
                return (
                  <div key={t as string} className="flow-step">
                    <span className="num"><C size={24} /></span>
                    <h3>{t as string}</h3>
                    <p>{d as string}</p>
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-3 d-flex flex-wrap gap-2 justify-content-center">
              <Link to="/products/nxt-radius" className="btn btn-primary">Explore NXT Radius <ArrowRight size={17} /></Link>
              <Link to="/products/nxt-radius#demo" className="btn btn-light-outline"><PlayCircle size={17} /> Watch the demo</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section" id="products">
        <div className="container">
          <SectionHead eyebrow="Our products" title={<>Ready software for <span className="text-gradient">every department</span></>} text="Eight more NXT products beyond RADIUS – each already built, each ready to be branded and customised for you." />
          <div className="row g-4">
            {others.map((p, i) => (
              <div key={p.slug} className="col-md-6 col-xl-4 col-xxl-3"><ProductCard p={p} delay={(i % 4) * 0.06} /></div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link to="/products" className="btn btn-light-outline btn-lg">Compare all products <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* B2B & B2C */}
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="row g-4">
            {([
              ['B2B', 'office-floor', 'Software for businesses', 'ISPs, hotels, retailers, distributors, HR teams and corporates run their operations on NXT.', products.filter((p) => p.audience.includes('B2B'))],
              ['B2C', 'phone-laptop', 'Apps for people', 'Consumer apps and customer-facing portals – for shoppers, subscribers and families.', products.filter((p) => p.audience.includes('B2C'))],
            ] as const).map(([tag, ph, t, d, list], i) => (
              <div key={tag} className="col-lg-6 reveal" style={{ ['--d' as string]: `${i * 0.1}s` }}>
                <div className="aud-card">
                  <img src={photo(ph, true)} alt="" loading="lazy" />
                  <span className="tagx">{tag}</span>
                  <h3 className="h4 mt-2">{t}</h3>
                  <p style={{ color: '#c9d5f3' }}>{d}</p>
                  <div className="d-flex flex-wrap gap-2">{list.map((p) => <Link key={p.slug} to={`/products/${p.slug}`} className="chip" style={{ padding: '7px 12px' }}>{p.shortName}</Link>)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section bg-soft" id="services">
        <div className="container">
          <SectionHead eyebrow="Our services" tone="orange" title={<>Complete software <span className="text-gradient">development services</span></>} text="Custom software, ERP, web and mobile apps, ISP solutions and automation – designed, built and supported by one team." />
          <div className="row g-4">
            {services.slice(0, 8).map((s, i) => (
              <div key={s.slug} className="col-sm-6 col-lg-4 col-xl-3"><ServiceCard s={s} delay={(i % 4) * 0.07} /></div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link to="/services" className="btn btn-primary btn-lg">View all services <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Industry solutions" tone="violet" title="Built around the way your industry works" text="Pick your industry to see the products and workflows that fit it." />
          <div className="row g-3">
            {solutions.map((s, i) => (
              <div key={s.slug} className="col-sm-6 col-lg-3 reveal" style={{ ['--d' as string]: `${(i % 4) * 0.06}s` }}>
                <Link to={`/solutions#${s.slug}`} className="ind-tile">
                  <img src={photo(s.photo, true)} alt="" loading="lazy" width={800} height={500} />
                  <div className="in">
                    <span className="icon-3d sm" style={{ ['--c' as string]: 'var(--blue)' }}><Icon name={s.icon} size={20} /></span>
                    <h3>{s.title}</h3>
                    <p className="clamp-3">{s.text}</p>
                    <span className="go">See solution <ArrowRight size={15} /></span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Screenshot showcase */}
      <section className="section bg-soft">
        <div className="container">
          <SectionHead eyebrow="Inside the software" title="Real screens from our products" text="These are the actual applications – not illustrations. Open any product to see more screenshots and its demo video." />
          <div className="filter-bar justify-content-center mb-4 reveal" role="tablist" aria-label="Product screenshots">
            {showcase.map((s) => {
              const p = products.find((x) => x.slug === s)!;
              return <button key={s} type="button" role="tab" aria-selected={tab === s} className={tab === s ? 'on' : ''} onClick={() => setTab(s)}>{p.shortName}</button>;
            })}
          </div>
          <div className="row g-4 align-items-center">
            <div className="col-lg-8" role="tabpanel" key={tab}>
              <div style={{ animation: 'fadein .5s ease' }}>
                <BrowserFrame src={productImage(active.slug, active.screenshots[0].file)} alt={`${active.shortName} – ${active.screenshots[0].caption}`} url={active.shortName} />
              </div>
            </div>
            <div className="col-lg-4">
              <span className="icon-3d mb-3" style={{ ['--c' as string]: active.accent }}><Icon name={active.icon} size={24} /></span>
              <h3 className="h4">{active.shortName}</h3>
              <p className="text-muted-2">{active.tagline}</p>
              <CheckList items={active.highlights.slice(0, 3)} />
              <div className="d-flex flex-wrap gap-2 mt-4">
                <Link to={`/products/${active.slug}#screenshots`} className="btn btn-primary btn-sm">All screenshots <ArrowRight size={15} /></Link>
                <Link to={`/products/${active.slug}#demo`} className="btn btn-light-outline btn-sm"><PlayCircle size={15} /> Watch demo</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why NXT */}
      <section className="section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 reveal">
              <div className="collage">
                <div className="ph p1"><img src={photo('team-meeting', true)} alt="Team planning a software project" loading="lazy" /></div>
                <div className="ph p2"><img src={photo('analytics', true)} alt="Analytics dashboard on a laptop" loading="lazy" /></div>
                <div className="ph p3"><img src={photo('high-five', true)} alt="Happy client after go-live" loading="lazy" /></div>
                <div className="badge-float b1"><span className="icon-3d sm" style={{ ['--c' as string]: 'var(--orange)' }}><Award size={20} /></span><div><strong>9</strong><span>ready products</span></div></div>
                <div className="badge-float b2"><span className="icon-3d sm" style={{ ['--c' as string]: '#059669' }}><Clock size={20} /></span><div><strong>24 h</strong><span>reply to enquiries</span></div></div>
              </div>
            </div>
            <div className="col-lg-6">
              <SectionHead left eyebrow="Why NXT RADIUS" title={<>A software partner that <span className="text-gradient">ships, then stays</span></>} text="We build products we can show you working today, deploy them on infrastructure you control and support them directly." />
              <div className="row g-3">
                {why.map((w, i) => (
                  <div key={w.title} className="col-sm-6 reveal" style={{ ['--d' as string]: `${(i % 2) * 0.08}s` }}>
                    <div className="d-flex gap-3 hover-lift">
                      <span className="icon-3d sm" style={{ ['--c' as string]: w.c }}><Icon name={w.icon} size={20} /></span>
                      <div>
                        <h3 className="h6 mb-1">{w.title}</h3>
                        <p className="text-muted-2 m-0" style={{ fontSize: '.88rem' }}>{w.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="d-flex flex-wrap gap-3 mt-4 pt-2">
                {[[Workflow, 'Automation'], [Gauge, 'Productivity'], [Wallet, 'Cost savings'], [BarChart3, 'Visibility']].map(([I, t]) => {
                  const C = I as typeof Users;
                  return <span key={t as string} className="chip blue" style={{ padding: '8px 14px', fontSize: '.84rem' }}><C size={15} /> {t as string}</span>;
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-soft">
        <div className="container">
          <SectionHead eyebrow="How we work" title={<>From idea <span className="text-gradient">to launch</span></>} text="Planning, design, development, testing, deployment and support – a clear process with something you can click every week." />
          <ProcessSteps steps={process} />
        </div>
      </section>

      {/* Technology expertise */}
      <PhotoSection image="server-rack" className="section">
        <div className="container">
          <SectionHead eyebrow="Technology expertise" title="Enterprise technology, used where it fits" text="The same proven stack runs through all our products – so every system is secure, fast and maintainable." />
          <div className="row g-4">
            {techGroups.map((g, i) => (
              <div key={g.title} className="col-md-6 col-xl-4 reveal" style={{ ['--d' as string]: `${(i % 3) * 0.07}s` }}>
                <div className="glass-card">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="icon-3d sm" style={{ ['--c' as string]: g.c }}><Icon name={g.icon} size={20} /></span>
                    <h3 className="h5 m-0">{g.title}</h3>
                  </div>
                  <div className="d-flex flex-wrap gap-2">{g.items.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PhotoSection>

      {/* Custom development */}
      <section className="section" id="custom">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 order-lg-2 reveal">
              <div className="img-frame" style={{ aspectRatio: '4 / 3' }}>
                <img src={photo('code-desk')} alt="Developer workspace" loading="lazy" />
                <div className="tag"><span className="icon-3d sm" style={{ ['--c' as string]: 'var(--blue)' }}><Code2 size={18} /></span> Custom software & ERP</div>
              </div>
            </div>
            <div className="col-lg-6 reveal">
              <span className="eyebrow orange">Custom software & ERP development</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.8rem,3.2vw,2.6rem)' }}>Need something that doesn’t exist yet? We build it.</h2>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                ERP systems, portals, mobile apps, integrations and business automation – designed around your process and delivered by the same team that built the products above.
              </p>
              <CheckList items={['ERP: purchase, inventory, sales, HR and approvals', 'Web apps, admin panels and customer portals', 'Integrations: payments, SMS, email, Tally, routers', 'Extensions and white-label versions of our products']} />
              <div className="d-flex flex-wrap gap-2 mt-4">
                <Link to="/contact?product=custom-software&type=Customization" className="btn btn-primary btn-lg">Discuss your project <ArrowRight size={18} /></Link>
                <Link to="/services" className="btn btn-light-outline btn-lg"><Rocket size={18} /> Our services</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />

      {/* Enquiry */}
      <section className="section" id="enquiry" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5 reveal">
              <span className="eyebrow">Talk to us</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.8rem,3.2vw,2.5rem)' }}>Tell us what you need – we’ll reply within one business day</h2>
              <p className="text-muted-2">Ask for a demo, pricing, customisation or anything else. Your message goes straight to our team.</p>
              <CheckList items={['Free live demo of any product', 'Clear pricing for licence, set-up and support', 'Honest advice on what fits your business']} />
              <div className="img-frame mt-4 d-none d-lg-block" style={{ aspectRatio: '16 / 10' }}>
                <img src={photo('handshake', true)} alt="Business handshake" loading="lazy" />
                <div className="tag"><span className="icon-3d sm" style={{ ['--c' as string]: '#059669' }}><Lock size={18} /></span> Your details stay private</div>
              </div>
            </div>
            <div className="col-lg-7 reveal"><EnquiryForm id="home-enquiry" compact /></div>
          </div>
        </div>
      </section>
    </>
  );
}
