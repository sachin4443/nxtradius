import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Seo, breadcrumbLd, organizationLd } from '../components/Seo';
import { PageHero, CtaBand, SectionHead, CheckList, PhotoSection, photo } from '../components/ui';
import { Icon } from '../components/Icon';
import { products } from '../content/products';
import { services } from '../content/services';

const values = [
  { icon: 'Rocket', c: '#1f5eff', title: 'Ship working software', text: 'We show, not tell. Every product can be demonstrated live.' },
  { icon: 'ShieldCheck', c: '#059669', title: 'Security by default', text: 'Encryption, role-based access and audit logs are standard, not extras.' },
  { icon: 'Handshake', c: '#ea580c', title: 'Honest advice', text: 'If a product is not the right fit, we will tell you – and suggest what is.' },
  { icon: 'Sparkles', c: '#7c3aed', title: 'Keep improving', text: 'Products evolve with feedback from the businesses that use them.' },
];

const capabilities = [
  { icon: 'Network', c: '#0891b2', title: 'Networking software', items: ['RADIUS servers and AAA', 'MikroTik and Cisco automation', 'SNMP, syslog and CoA'] },
  { icon: 'Code2', c: '#1f5eff', title: 'Web & mobile applications', items: ['React, Next.js and Blazor front-ends', 'Installable PWAs and Android apps', 'Responsive admin panels'] },
  { icon: 'Server', c: '#059669', title: 'Backend & integrations', items: ['ASP.NET Core and Node.js APIs', 'Payments, SMS, email, Tally', 'PostgreSQL and SQL Server'] },
  { icon: 'Boxes', c: '#ea580c', title: 'ERP & business systems', items: ['ERP, inventory, purchase and POS', 'HR, payroll and compliance', 'CRM and workflow automation'] },
];

export default function About() {
  return (
    <>
      <Seo
        title="About Us – Network eXcellence & Technology"
        description="NXT RADIUS is a software company building ISP, ERP, HR, payroll, inventory, task and e-commerce products, and offering custom software development."
        path="/about"
        jsonLd={[organizationLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])]}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/about', label: 'About us' }]}
        eyebrow="About NXT RADIUS"
        title={<>Network e<span style={{ color: 'var(--orange)' }}>X</span>cellence &amp; Technology</>}
        lead="A product-focused software company. We started with the hardest problem we knew – running an ISP – and kept building the software growing businesses need around it."
        image="presentation"
      />

      <section className="section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 reveal">
              <div className="collage" style={{ minHeight: 480 }}>
                <div className="ph p1"><img src={photo('team-laptops', true)} alt="Our development team at work" loading="lazy" /></div>
                <div className="ph p2"><img src={photo('server-rack', true)} alt="Network and server infrastructure" loading="lazy" /></div>
                <div className="ph p3"><img src={photo('handshake', true)} alt="Long-term client partnership" loading="lazy" /></div>
                <div className="badge-float b1"><span className="icon-3d sm" style={{ ['--c' as string]: 'var(--blue)' }}><Icon name="Boxes" size={20} /></span><div><strong>{products.length}</strong><span>ready products</span></div></div>
                <div className="badge-float b2"><span className="icon-3d sm" style={{ ['--c' as string]: 'var(--orange)' }}><Icon name="Sparkles" size={20} /></span><div><strong>{services.length}</strong><span>services</span></div></div>
              </div>
            </div>
            <div className="col-lg-6 reveal">
              <span className="eyebrow">Who we are</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>Engineers who understand networks <span className="text-gradient">and business</span></h2>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                Our flagship, NXT Radius, speaks RADIUS, MikroTik RouterOS and Cisco IOS natively. The same engineering discipline – clean architecture, security, audit trails and automated tests – runs through every NXT product: hotspot, ISP CRM, payroll, HR, inventory ERP, tasks, commerce and LifeVault.
              </p>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                Because we own the products, we customise them deeply – your workflow, your reports, your branding, your server – and we build completely new software when nothing on the market fits.
              </p>
              <CheckList items={['Ready products you can see working today', 'Custom software & ERP development', 'Deployment, training and long-term support']} />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <PhotoSection image="meeting-room" className="section">
        <div className="container">
          <SectionHead eyebrow="Mission & vision" title="Why we exist and where we are going" />
          <div className="row g-4">
            {[
              ['Target', '#60a5fa', 'Our mission', 'Give every growing business – from a local ISP to a multi-branch company – software that is as capable as what large enterprises use, at a cost and complexity they can manage.', ['Affordable, ready-to-deploy products', 'Fast, honest implementation', 'Support that actually answers']],
              ['Eye', '#fbbf24', 'Our vision', 'To be the most trusted Indian product company for network operators and operations-heavy businesses – known for software that works in the real world and a team that stays after go-live.', ['Products used across India and abroad', 'Long-term partnerships, not one-off projects', 'Continuous innovation in every product']],
            ].map(([ic, c, t, d, pts]) => (
              <div key={t as string} className="col-lg-6 reveal">
                <div className="glass-card" style={{ padding: 'clamp(24px,3.5vw,40px)' }}>
                  <span className="icon-3d mb-3" style={{ ['--c' as string]: c as string }}><Icon name={ic as string} size={26} /></span>
                  <h3 className="h2" style={{ fontSize: 'clamp(1.4rem,2.4vw,1.9rem)' }}>{t as string}</h3>
                  <p style={{ fontSize: '1.05rem', color: '#c9d5f3' }}>{d as string}</p>
                  <ul className="list-unstyled d-grid gap-2 m-0">
                    {(pts as string[]).map((p) => <li key={p} className="d-flex gap-2" style={{ color: '#fff', fontWeight: 600 }}><CheckCircle2 size={18} style={{ color: c as string, flex: 'none', marginTop: 3 }} /> {p}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PhotoSection>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Our values" title="How we work" />
          <div className="row g-4">
            {values.map((v, i) => (
              <div key={v.title} className="col-md-6 col-lg-3 reveal" style={{ ['--d' as string]: `${i * 0.06}s` }}>
                <div className="card-x hover card-pad text-center">
                  <span className="icon-3d mb-3" style={{ ['--c' as string]: v.c }}><Icon name={v.icon} size={24} /></span>
                  <h3 className="h5">{v.title}</h3>
                  <p className="text-muted-2 m-0">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5 reveal">
              <SectionHead left eyebrow="Expertise" title="Development capabilities" text="From protocol-level networking to polished customer portals and complete ERP systems." />
              <div className="img-frame mb-4" style={{ aspectRatio: '16 / 10' }}>
                <img src={photo('engineer', true)} alt="Engineer planning a system design" loading="lazy" />
              </div>
              <Link to="/services" className="btn btn-primary">See all services <ArrowRight size={17} /></Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {capabilities.map((c) => (
                  <div key={c.title} className="col-sm-6 reveal">
                    <div className="card-x card-pad">
                      <div className="d-flex align-items-center gap-3 mb-3"><span className="icon-3d sm" style={{ ['--c' as string]: c.c }}><Icon name={c.icon} size={20} /></span><h3 className="h6 m-0">{c.title}</h3></div>
                      <CheckList items={c.items} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Let’s build something reliable together" text="Send us your requirement – we reply within one business day." />
    </>
  );
}
