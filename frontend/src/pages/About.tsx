import { Link } from 'react-router-dom';
import { Target, Eye, Rocket, ShieldCheck, Handshake, Lightbulb, ArrowRight, Code2, Server, Network, Users } from 'lucide-react';
import { Seo, breadcrumbLd, organizationLd } from '../components/Seo';
import { PageHero, CtaBand, SectionHead, CheckList } from '../components/ui';
import { products } from '../content/products';
import { site } from '../content/site';

export default function About() {
  return (
    <>
      <Seo
        title="About Us – Network eXcellence & Technology"
        description="NXT RADIUS is a software company building ISP, HR, payroll, inventory, task and e-commerce products and custom software for businesses in India and abroad."
        path="/about"
        jsonLd={[organizationLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])]}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/about', label: 'About us' }]}
        eyebrow="About NXT RADIUS"
        title={<>Network e<span style={{ color: 'var(--orange)' }}>X</span>cellence &amp; Technology</>}
        lead="We are a product-focused software company. We started with the hardest problem we knew – running an ISP – and kept building the software growing businesses need around it."
      />

      <section className="section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 reveal">
              <span className="eyebrow">Who we are</span>
              <h2 className="mt-3" style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>Engineers who understand networks and business</h2>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                Our flagship, NXT Radius, speaks RADIUS, MikroTik RouterOS and Cisco IOS natively. That same engineering discipline – clean architecture, security, audit trails and automated tests – runs through our WiFi hotspot, CRM, payroll, HR, inventory, task-management and e-commerce products.
              </p>
              <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>
                Because we own the products, we can customise them deeply: your workflow, your reports, your branding, your server.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                {[[String(products.length), 'ready products'], ['8', 'industries'], ['.NET + React', 'core stack'], ['On-prem / cloud', 'deployment']].map(([v, l], i) => (
                  <div key={l} className="col-6 reveal" style={{ ['--d' as string]: `${i * 0.07}s` }}>
                    <div className="card-x card-pad stat"><strong style={{ fontSize: v.length > 4 ? '1.5rem' : undefined }}>{v}</strong><span>{l}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container">
          <div className="row g-4">
            {[
              [Target, 'Our mission', 'Give every growing business – from a local ISP to a multi-branch company – software that is as capable as what large enterprises use, at a cost and complexity they can manage.'],
              [Eye, 'Our vision', 'To be the most trusted Indian product company for network operators and operations-heavy businesses, known for software that works in the real world and support that answers.'],
            ].map(([I, t, d]) => {
              const C = I as typeof Target;
              return (
                <div key={t as string} className="col-md-6 reveal">
                  <div className="card-x card-pad" style={{ padding: 36 }}>
                    <span className="icon-tile mb-3" style={{ background: 'var(--grad)' }}><C size={22} /></span>
                    <h2 className="h3">{t as string}</h2>
                    <p className="text-muted-2 m-0" style={{ fontSize: '1.05rem' }}>{d as string}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Our values" title="How we work" />
          <div className="row g-4">
            {[
              [Rocket, 'Ship working software', 'We show, not tell. Every product can be demonstrated live.'],
              [ShieldCheck, 'Security by default', 'Encryption, role-based access and audit logs are standard, not extras.'],
              [Handshake, 'Honest advice', 'If a product is not the right fit, we will tell you – and suggest what is.'],
              [Lightbulb, 'Keep improving', 'Products evolve with feedback from the businesses that use them.'],
            ].map(([I, t, d], i) => {
              const C = I as typeof Target;
              return (
                <div key={t as string} className="col-md-6 col-lg-3 reveal" style={{ ['--d' as string]: `${i * 0.06}s` }}>
                  <div className="card-x hover card-pad">
                    <span className="icon-soft mb-3"><C size={22} /></span>
                    <h3 className="h5">{t as string}</h3>
                    <p className="text-muted-2 m-0">{d as string}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <SectionHead left eyebrow="Expertise" title="Development capabilities" text="From protocol-level networking to polished customer portals." />
              <Link to="/contact?product=custom-software&type=Customization" className="btn btn-primary">Start a project <ArrowRight size={17} /></Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {[
                  [Network, 'Networking software', ['RADIUS servers and AAA', 'MikroTik and Cisco automation', 'SNMP, syslog and CoA']],
                  [Code2, 'Web & mobile applications', ['React, Next.js and Blazor front-ends', 'Installable PWAs and Android TWA', 'Responsive admin panels']],
                  [Server, 'Backend & integrations', ['ASP.NET Core and Node.js APIs', 'Payments, SMS, email, Tally', 'PostgreSQL and SQL Server']],
                  [Users, 'Business systems', ['HR, payroll and compliance', 'Inventory, purchase and POS', 'CRM and workflow automation']],
                ].map(([I, t, items]) => {
                  const C = I as typeof Target;
                  return (
                    <div key={t as string} className="col-sm-6 reveal">
                      <div className="card-x card-pad">
                        <div className="d-flex align-items-center gap-2 mb-3"><C size={20} style={{ color: 'var(--blue)' }} /><h3 className="h6 m-0">{t as string}</h3></div>
                        <CheckList items={items as string[]} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title={`Let’s build something reliable together`} text={`Write to ${site.email} or send an enquiry – we reply within one business day.`} />
    </>
  );
}
