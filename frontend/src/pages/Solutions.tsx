import { Link } from 'react-router-dom';
import { ArrowRight, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, CtaBand, photo } from '../components/ui';
import { Icon } from '../components/Icon';
import { solutions } from '../content/site';
import { getProduct } from '../content/products';

export default function Solutions() {
  return (
    <>
      <Seo
        title="Industry Solutions – ISP, Telecom, Hospitality, Retail, SMB, Corporate, HR & E-commerce"
        description="Software solutions by industry: ISPs and telecom, hotels and public WiFi, retail and distribution, SMBs, corporate organisations, HR teams and e-commerce businesses."
        path="/solutions"
        jsonLd={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Solutions', path: '/solutions' }])}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/solutions', label: 'Solutions' }]}
        eyebrow="Solutions by industry"
        title={<>The right software for <span className="text-gradient">your industry</span></>}
        lead="Each industry has its own pressures. Here is how our products answer them – and where we customise."
        image="office-floor"
      >
        <div className="d-flex flex-wrap gap-2 mt-4">
          {solutions.map((s) => <a key={s.slug} href={`#${s.slug}`} className="chip" style={{ padding: '8px 14px', fontSize: '.84rem', background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}>{s.title}</a>)}
        </div>
      </PageHero>

      {solutions.map((s, i) => (
        <section key={s.slug} id={s.slug} className={`section${i % 2 ? ' bg-soft' : ''}`} style={{ scrollMarginTop: 80 }}>
          <div className="container">
            <div className="row g-5 align-items-start">
              <div className="col-lg-5 reveal">
                <div className="img-frame mb-4" style={{ aspectRatio: '16 / 9' }}>
                  <img src={photo(s.photo, true)} alt={s.title} loading="lazy" />
                  <div className="tag"><span className="icon-3d sm" style={{ ['--c' as string]: 'var(--blue)' }}><Icon name={s.icon} size={18} /></span> {s.title}</div>
                </div>
                <h2 style={{ fontSize: 'clamp(1.6rem,3vw,2.3rem)' }}>{s.title}</h2>
                <p className="text-muted-2" style={{ fontSize: '1.05rem' }}>{s.text}</p>
                <h3 className="h6 mt-4 mb-3 text-uppercase" style={{ letterSpacing: '.1em', color: 'var(--faint)' }}>Challenges we solve</h3>
                <ul className="check-list">
                  {s.challenges.map((c) => <li key={c}><AlertCircle size={17} style={{ color: 'var(--orange)' }} /> {c}</li>)}
                </ul>
                <Link to={`/contact?product=${s.products[0]}&type=Request%20a%20Demo`} className="btn btn-primary mt-4">Request a demo <ArrowRight size={17} /></Link>
              </div>
              <div className="col-lg-7">
                <div className="row g-3">
                  {s.products.map((slug, j) => {
                    const p = getProduct(slug)!;
                    return (
                      <div key={slug} className="col-12 reveal" style={{ ['--d' as string]: `${j * 0.07}s` }}>
                        <Link to={`/products/${slug}`} className="card-x hover d-flex gap-3 text-reset" style={{ padding: 22 }}>
                          <span className="icon-3d" style={{ ['--c' as string]: p.accent }}><Icon name={p.icon} size={22} /></span>
                          <div>
                            <h3 className="h5 mb-1">{p.name}</h3>
                            <p className="text-muted-2 mb-2" style={{ fontSize: '.92rem' }}>{p.summary}</p>
                            <span className="link-arrow" style={{ color: 'var(--blue)', fontSize: '.9rem' }}>View product <ArrowRight size={15} /></span>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                  <div className="col-12 reveal">
                    <div className="sol-out">
                      <img src={photo(s.photo2, true)} alt="" loading="lazy" />
                      <div className="sol-in">
                        <span className="eyebrow" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}>What you get</span>
                        <ul className="list-unstyled d-grid gap-2 mt-3 mb-0">
                          {s.outcomes.map((o, k) => <li key={o} className="sol-pill" style={{ ['--d' as string]: `${k * 0.15}s` }}><CheckCircle2 size={17} /> {o}</li>)}
                        </ul>
                      </div>
                      <span className="sol-badge"><Sparkles size={16} /> {s.products.length} NXT product{s.products.length > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
      <CtaBand title="Don’t see your industry?" text="Our products are flexible and we build custom software. Tell us your workflow and we will suggest the best fit." />
    </>
  );
}
