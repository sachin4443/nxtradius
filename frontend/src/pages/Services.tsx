import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, SectionHead, CtaBand, ProcessSteps, PhotoSection, photo } from '../components/ui';
import { Icon } from '../components/Icon';
import { services, process } from '../content/services';
import { site } from '../content/site';

export default function Services() {
  return (
    <>
      <Seo
        title="Software Development Services – Custom Software, ERP, Web & Mobile Apps"
        description="Custom software development, ERP development, ISP & network solutions, web development, mobile apps, UI/UX design, business automation, cloud deployment, SEO and support."
        keywords="custom software development, ERP development, web development company, mobile app development, UI UX design, business automation, ISP software development"
        path="/services"
        jsonLd={[
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]),
          ...services.map((s) => ({ '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.short, provider: { '@type': 'Organization', name: site.name, url: site.url }, areaServed: 'IN' })),
        ]}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/services', label: 'Services' }]}
        eyebrow="What we do"
        title={<>Complete software <span className="text-gradient">development services</span></>}
        lead="Multiple business processes eating your time? From custom software and ERP to mobile apps and automation – we design, build, deploy and support it."
        image="team-laptops"
      >
        <div className="d-flex flex-wrap gap-2 mt-4">
          <Link to="/contact?product=custom-software&type=Customization" className="btn btn-orange btn-lg">Discuss your project <ArrowRight size={18} /></Link>
          <a href="#all-services" className="btn btn-ghost-white btn-lg">Browse services</a>
        </div>
      </PageHero>

      <section className="section" id="all-services">
        <div className="container">
          <SectionHead eyebrow="Services" title="Everything you need to digitise your business" text="Pick one service or combine them – every project is handled by the same experienced team." />
          <div className="d-grid gap-5">
            {services.map((s, i) => (
              <article key={s.slug} id={s.slug} className="row g-4 g-lg-5 align-items-center">
                <div className={`col-lg-6 reveal ${i % 2 ? 'order-lg-2' : ''}`}>
                  <div className="img-frame" style={{ aspectRatio: '16 / 10' }}>
                    <img src={photo(s.photo, true)} alt={s.title} loading="lazy" width={800} height={500} />
                    <div className="tag"><span className="icon-3d sm" style={{ ['--c' as string]: s.color }}><Icon name={s.icon} size={18} /></span> {s.title}</div>
                  </div>
                </div>
                <div className="col-lg-6 reveal">
                  <span className="eyebrow" style={{ color: s.color }}>{String(i + 1).padStart(2, '0')} · Service</span>
                  <h2 className="mt-3" style={{ fontSize: 'clamp(1.5rem,2.6vw,2.1rem)' }}>{s.title}</h2>
                  <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>{s.short}</p>
                  <div className="row g-2 mt-1">
                    {s.points.map((pt) => (
                      <div key={pt} className="col-sm-6">
                        <div className="d-flex gap-2 align-items-start" style={{ fontSize: '.94rem', fontWeight: 600 }}><CheckCircle2 size={18} style={{ color: s.color, flex: 'none', marginTop: 2 }} /> {pt}</div>
                      </div>
                    ))}
                  </div>
                  <Link to={`/contact?product=${s.slug === 'erp-development' ? 'nxt-inventory' : 'custom-software'}&type=Customization`} className="btn btn-light-outline mt-4">Enquire about {s.title.toLowerCase()} <ArrowRight size={16} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PhotoSection image="planning" className="section">
        <div className="container">
          <SectionHead eyebrow="From forming to launch" title="Our delivery process" text="Planning, research, design, development, testing, deployment and support – with a working build to review every week." />
          <div className="glass-card" style={{ padding: 'clamp(20px,4vw,44px)', background: 'rgba(255,255,255,.96)', color: 'var(--ink)' }}>
            <ProcessSteps steps={process} />
          </div>
        </div>
      </PhotoSection>

      <CtaBand title="Have an idea or a process to automate?" text="Share your requirement – we will suggest the right approach, timeline and budget, with no obligation." />
    </>
  );
}
