import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Users, Router, ShieldCheck, Server, Database, BarChart3, Layers, Code2, Rocket, Headphones, Lock, Cpu,
  Workflow, Gauge, Wallet, FileText, Activity, PlayCircle, Smartphone, Globe2, PenTool, TestTube2, LifeBuoy,
} from 'lucide-react';
import { HeroSlider } from '../components/HeroSlider';
import { Seo, organizationLd } from '../components/Seo';
import { SectionHead, CheckList, CtaBand, BrowserFrame } from '../components/ui';
import { ProductCard } from '../components/ProductCard';
import { SessionsMock, PlansMock, ResellerMock, TrafficMock } from '../components/Mockups';
import { EnquiryForm } from '../components/EnquiryForm';
import { Icon } from '../components/Icon';
import { products, productImage } from '../content/products';
import { site, solutions } from '../content/site';

const radiusCards = [
  { icon: Router, color: '#2563eb', title: 'PPPoE RADIUS authentication', text: 'Every login is checked against the subscriber, plan, expiry and MAC/static-IP rules – and every session is accounted.', points: ['Built-in server on UDP 1812/1813', 'Accept/reject log with reasons', 'Live RADIUS terminal'], mock: <SessionsMock /> },
  { icon: Gauge, color: '#ea580c', title: 'Plans & speed control', text: 'Home and business packages with speed, validity and price. Changes reach the router through CoA.', points: ['Upload / download speed per plan', 'Cisco QoS policy per package speed', 'Package history per subscriber'], mock: <PlansMock /> },
  { icon: Users, color: '#16a34a', title: 'Resellers, LCOs & wallets', text: 'Give every partner a login and prepaid wallet. They recharge their customers; you keep control.', points: ['Multi-level sites and child sites', 'Top-up, debit and transfer', 'Partners see only their subscribers'], mock: <ResellerMock /> },
  { icon: Activity, color: '#0891b2', title: 'Live monitoring', text: 'See who is online per NAS, live interface traffic, real-time subscriber speed and login rejects.', points: ['Live users by NAS', 'SNMP interface graphs', 'Expiring today / tomorrow / 7 days'], mock: <TrafficMock /> },
];

const why = [
  { icon: Rocket, title: 'Ready products, not promises', text: 'Every product on this site is already built and can be demonstrated live.' },
  { icon: Layers, title: 'Customised to fit', text: 'We adapt fields, workflows, reports and branding to the way you work.' },
  { icon: Server, title: 'Your server, your data', text: 'Deploy on your own Windows/IIS server or cloud VM. No lock-in to our hosting.' },
  { icon: Lock, title: 'Security built in', text: 'Role-based access, audit logs, 2FA options and encrypted secrets across products.' },
  { icon: Headphones, title: 'Direct engineering support', text: 'You talk to the people who build the software – from set-up to go-live.' },
  { icon: Code2, title: 'Modern, maintainable stack', text: '.NET, React, TypeScript and PostgreSQL – technologies with a long future.' },
];

const benefits = [
  { icon: Workflow, title: 'Automation', text: 'Expiry disconnects, reminders, payroll runs and stock postings happen automatically.' },
  { icon: Gauge, title: 'Productivity', text: 'Teams stop re-typing data between Excel sheets, routers and accounting.' },
  { icon: Wallet, title: 'Cost savings', text: 'One-time or subscription pricing without per-feature surprises.' },
  { icon: BarChart3, title: 'Visibility', text: 'Dashboards show revenue, usage, stock and performance in real time.' },
];

const techGroups = [
  { icon: Cpu, title: 'Backend', items: ['ASP.NET Core', 'C# / .NET 8–10', 'Node.js + Express', 'REST APIs + Swagger', 'SignalR real-time'] },
  { icon: Globe2, title: 'Frontend', items: ['React + TypeScript', 'Vite', 'Next.js', 'Blazor', 'Bootstrap / Tailwind', 'PWA'] },
  { icon: Database, title: 'Data', items: ['PostgreSQL', 'SQL Server', 'Entity Framework Core', 'Supabase', 'Excel import / export'] },
  { icon: Router, title: 'Networking', items: ['RADIUS (RFC 2865/2866/5176)', 'MikroTik RouterOS API', 'Cisco IOS / IOS-XE / IOS-XR', 'SNMP', 'Syslog'] },
  { icon: Smartphone, title: 'Integrations', items: ['Razorpay', 'SMS gateways', 'SMTP email', 'Tally', 'WhatsApp click-to-chat'] },
  { icon: ShieldCheck, title: 'Security', items: ['JWT + refresh tokens', 'TOTP 2FA', 'AES-GCM encryption', 'Role-based access', 'Audit trails'] },
];

const showcase = ['nxt-radius', 'nxt-hotspot', 'inventory-erp', 'task-management', 'nijmitra', 'ecommerce-suite'];

export default function Home() {
  const [tab, setTab] = useState(showcase[0]);
  const active = products.find((p) => p.slug === tab)!;
  const others = products.filter((p) => !p.flagship);

  return (
    <>
      <Seo
        title="NXT RADIUS – ISP Billing & RADIUS Software, HR, Payroll, Inventory & Custom Software"
        description="NXT RADIUS builds ready-to-deploy software: ISP billing & RADIUS for MikroTik and Cisco, WiFi hotspot, ISP sales CRM, payroll & HRMS, inventory ERP, task management, e-commerce and custom development."
        keywords="ISP billing software, RADIUS software, MikroTik RADIUS, Cisco PPPoE, WiFi hotspot software, payroll software, inventory software, custom software development India"
        path="/"
        jsonLd={[organizationLd, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }]}
      />
      <HeroSlider />

      {/* Trusted technology strip */}
      <section className="section-sm" style={{ paddingTop: 44, paddingBottom: 44, borderBottom: '1px solid var(--line)' }}>
        <div className="container">
          <p className="text-center text-muted-2 fw-bold mb-4" style={{ fontSize: '.82rem', letterSpacing: '.14em', textTransform: 'uppercase' }}>
            Works with the platforms your business already runs on
          </p>
          <div className="logo-strip">
            {['MikroTik RouterOS', 'Cisco IOS-XE', 'Razorpay', 'Tally', 'PostgreSQL', '.NET', 'React', 'SMS gateways'].map((t) => (
              <span key={t}><Layers size={16} /> {t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="section-sm">
        <div className="container">
          <div className="row g-4">
            {[['9', 'ready-to-deploy products'], ['8', 'industries served'], ['2', 'NAS vendors automated – MikroTik & Cisco'], ['100%', 'customisable to your workflow']].map(([v, l], i) => (
              <div key={l} className="col-6 col-lg-3 reveal" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                <div className="stat"><strong>{v}</strong><span>{l}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
              <div key={c.title} className="col-md-6 col-xl-3 reveal" style={{ ['--d' as string]: `${i * 0.07}s` }}>
                <div className="card-x hover card-pad d-flex flex-column" style={{ padding: 22 }}>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="icon-tile" style={{ background: c.color, width: 42, height: 42, borderRadius: 12 }}><c.icon size={20} /></span>
                    <h3 className="h6 m-0" style={{ fontSize: '1.02rem' }}>{c.title}</h3>
                  </div>
                  <p className="text-muted-2" style={{ fontSize: '.9rem' }}>{c.text}</p>
                  <ul className="check-list mb-4" style={{ gap: 6 }}>
                    {c.points.map((p) => <li key={p} style={{ fontSize: '.85rem' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: '#ff7a1a', marginTop: 9, flex: 'none' }} /> {p}</li>)}
                  </ul>
                  <div className="mt-auto">{c.mock}</div>
                </div>
              </div>
            ))}
          </div>

          {/* How it fits */}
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

      {/* Featured products */}
      <section className="section" id="products">
        <div className="container">
          <SectionHead eyebrow="Our products" title={<>Ready software for <span className="text-gradient">every department</span></>} text="Eight more products beyond RADIUS – each already built, each ready to be branded and customised for you." />
          <div className="row g-4">
            {others.map((p, i) => (
              <div key={p.slug} className="col-md-6 col-xl-4"><ProductCard p={p} delay={(i % 3) * 0.07} /></div>
            ))}
            <div className="col-md-6 col-xl-4">
              <div className="dark-band h-100 d-flex flex-column reveal" style={{ borderRadius: 18, padding: 32 }}>
                <span className="icon-tile mb-3" style={{ background: 'var(--orange)' }}><Code2 size={22} /></span>
                <h3 className="h4" style={{ color: '#fff' }}>Custom software development</h3>
                <p>Need a portal, an integration or a product of your own? Our team designs and builds it – or extends one of the products above.</p>
                <ul className="check-list mb-4" style={{ color: '#dfe7ff' }}>
                  {['Web apps & admin panels', 'Business automation', 'API & payment integrations', 'White-label versions'].map((t) => <li key={t} style={{ color: '#dfe7ff' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: '#ff7a1a', marginTop: 9, flex: 'none' }} /> {t}</li>)}
                </ul>
                <Link to="/contact?product=custom-software&type=Customization" className="btn btn-orange mt-auto align-self-start">Discuss your idea <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
          <div className="text-center mt-5">
            <Link to="/products" className="btn btn-light-outline btn-lg">Compare all products <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="section bg-soft">
        <div className="container">
          <SectionHead eyebrow="Industry solutions" tone="violet" title="Built around the way your industry works" text="Pick your industry to see the products and workflows that fit it." />
          <div className="row g-3">
            {solutions.map((s, i) => (
              <div key={s.slug} className="col-sm-6 col-lg-3 reveal" style={{ ['--d' as string]: `${(i % 4) * 0.06}s` }}>
                <Link to={`/solutions#${s.slug}`} className="card-x hover d-block text-reset" style={{ padding: 22 }}>
                  <span className="icon-soft mb-3"><Icon name={s.icon} size={22} /></span>
                  <h3 className="h6" style={{ fontSize: '1rem' }}>{s.title}</h3>
                  <p className="text-muted-2 mb-2 clamp-3" style={{ fontSize: '.86rem' }}>{s.text}</p>
                  <span className="link-arrow" style={{ fontSize: '.86rem', color: 'var(--blue)' }}>See solution <ArrowRight size={15} /></span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Screenshot showcase */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Inside the software" title="Real screens from our products" text="These are the actual applications – not illustrations. Open any product to see more screenshots and its demo video." />
          <div className="filter-bar justify-content-center mb-4 reveal" role="tablist" aria-label="Product screenshots">
            {showcase.map((s) => {
              const p = products.find((x) => x.slug === s)!;
              return (
                <button key={s} type="button" role="tab" aria-selected={tab === s} className={tab === s ? 'on' : ''} onClick={() => setTab(s)}>{p.shortName}</button>
              );
            })}
          </div>
          <div className="row g-4 align-items-center">
            <div className="col-lg-8 reveal" role="tabpanel" key={tab}>
              <div style={{ animation: 'fadein .5s ease' }}>
                <BrowserFrame src={productImage(active.slug, active.screenshots[0].file)} alt={`${active.shortName} – ${active.screenshots[0].caption}`} url={active.shortName} />
              </div>
            </div>
            <div className="col-lg-4 reveal">
              <span className="icon-tile mb-3" style={{ background: active.accent }}><Icon name={active.icon} size={22} /></span>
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

      {/* Why choose us + benefits */}
      <section className="section bg-soft">
        <div className="container">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5">
              <SectionHead left eyebrow="Why NXT RADIUS" title="A software partner that ships, then stays" text="We build products we can show you working today, deploy them on infrastructure you control and support them directly." />
              <div className="row g-3">
                {benefits.map((b) => (
                  <div key={b.title} className="col-6 reveal">
                    <div className="card-x" style={{ padding: 18 }}>
                      <b.icon size={22} style={{ color: 'var(--orange)' }} />
                      <h3 className="h6 mt-2 mb-1">{b.title}</h3>
                      <p className="text-muted-2 m-0" style={{ fontSize: '.84rem' }}>{b.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {why.map((w, i) => (
                  <div key={w.title} className="col-sm-6 reveal" style={{ ['--d' as string]: `${(i % 2) * 0.08}s` }}>
                    <div className="card-x hover card-pad">
                      <span className="icon-soft mb-3"><w.icon size={22} /></span>
                      <h3 className="h5">{w.title}</h3>
                      <p className="text-muted-2 m-0" style={{ fontSize: '.93rem' }}>{w.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology expertise */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Technology expertise" title="Enterprise technology, used where it fits" text="The same proven stack runs through all our products – so every system is secure, fast and maintainable." />
          <div className="row g-4">
            {techGroups.map((g, i) => (
              <div key={g.title} className="col-md-6 col-lg-4 reveal" style={{ ['--d' as string]: `${(i % 3) * 0.07}s` }}>
                <div className="card-x card-pad">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="icon-soft"><g.icon size={22} /></span>
                    <h3 className="h5 m-0">{g.title}</h3>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {g.items.map((t) => <span key={t} className="chip">{t}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom development */}
      <section className="section bg-soft" id="custom">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5 reveal">
              <span className="eyebrow orange">Custom software development</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.8rem,3.2vw,2.6rem)' }}>Need something that doesn’t exist yet? We build it.</h2>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                Web applications, portals, mobile-ready PWAs, integrations and business automation – designed around your process and delivered by the same team that built the products above.
              </p>
              <CheckList items={['Web apps, admin panels and customer portals', 'Integrations: payment, SMS, email, Tally, routers', 'Automation of manual Excel-based processes', 'Extensions and white-label versions of our products']} />
              <Link to="/contact?product=custom-software&type=Customization" className="btn btn-primary btn-lg mt-4">Discuss your project <ArrowRight size={18} /></Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {[
                  [PenTool, '1. Discover', 'We map your workflow, users and reports in a short discovery session.'],
                  [Layers, '2. Design', 'Screens and data model are agreed before a line of code is written.'],
                  [Code2, '3. Build', 'Weekly progress you can click through on a staging link.'],
                  [TestTube2, '4. Test', 'Automated tests and user acceptance with your team.'],
                  [Rocket, '5. Deploy', 'Go-live on your server or cloud, with data migration.'],
                  [LifeBuoy, '6. Support', 'Training, fixes and enhancements after launch.'],
                ].map(([I, t, d], i) => {
                  const C = I as typeof Users;
                  return (
                    <div key={t as string} className="col-sm-6 reveal" style={{ ['--d' as string]: `${(i % 2) * 0.08}s` }}>
                      <div className="card-x" style={{ padding: 20 }}>
                        <div className="d-flex gap-3">
                          <span className="icon-soft"><C size={20} /></span>
                          <div>
                            <h3 className="h6 mb-1">{t as string}</h3>
                            <p className="text-muted-2 m-0" style={{ fontSize: '.88rem' }}>{d as string}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
              <p className="text-muted-2">Ask for a demo, pricing, customisation or anything else. Your message goes straight to our team’s inbox.</p>
              <CheckList items={['Free live demo of any product', 'Clear pricing for licence, set-up and support', 'Honest advice on what fits your business']} />
              <p className="mt-4 mb-0 text-muted-2" style={{ fontSize: '.92rem' }}>Prefer email? <a href={`mailto:${site.email}`}>{site.email}</a></p>
            </div>
            <div className="col-lg-7 reveal"><EnquiryForm id="home-enquiry" compact /></div>
          </div>
        </div>
      </section>
    </>
  );
}
