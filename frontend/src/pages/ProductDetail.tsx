import { Link, useParams } from 'react-router-dom';
import { ArrowRight, PlayCircle, CalendarCheck, Server, Paintbrush, Wrench, CheckCircle2, Building2 } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { CheckList, FaqList, SectionHead, BrowserFrame, PhotoSection, ProcessSteps } from '../components/ui';
import { Gallery } from '../components/Gallery';
import { DemoVideo } from '../components/DemoVideo';
import { EnquiryForm } from '../components/EnquiryForm';
import { PreviewMock } from '../components/Mockups';
import { ProductCard } from '../components/ProductCard';
import { Icon } from '../components/Icon';
import { categories, getProduct, productImage, products } from '../content/products';
import { site } from '../content/site';
import NotFound from './NotFound';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const p = getProduct(slug);
  if (!p) return <NotFound />;

  const related = products.filter((x) => x.slug !== p.slug && (x.category === p.category || x.industries.some((i) => p.industries.includes(i)))).slice(0, 3);
  const hasShots = p.screenshots.length > 0;
  const sections = [
    ['overview', 'Overview'], ['demo', 'Demo'], ['features', 'Features'], ['how-it-works', 'How it works'], ['modules', 'Modules'],
    ...(hasShots ? [['screenshots', 'Screenshots']] : []), ['technical', 'Technical'], ['faq', 'FAQ'], ['request-demo', 'Request demo'],
  ];

  return (
    <>
      <Seo
        title={p.seo.title}
        description={p.seo.description}
        keywords={p.seo.keywords}
        path={`/products/${p.slug}`}
        type="product"
        image={hasShots ? productImage(p.slug, p.screenshots[0].file) : undefined}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: p.name,
            description: p.summary,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web browser; server: Windows Server / Linux',
            url: `${site.url}/products/${p.slug}`,
            image: hasShots ? `${site.url}${productImage(p.slug, p.screenshots[0].file)}` : `${site.url}/brand/og-image.png`,
            featureList: p.features.map((f) => f.title).join(', '),
            publisher: { '@type': 'Organization', name: site.name, url: site.url },
          },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: p.shortName, path: `/products/${p.slug}` }]),
        ]}
      />

      {/* Hero */}
      <section className="page-hero prod-hero" style={{ paddingBottom: 56, ['--acc' as string]: p.accent }}>
        <span className="blob b1" aria-hidden="true" /><span className="blob b2" aria-hidden="true" />
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/products">Products</Link><span aria-hidden="true">/</span><span aria-current="page">{p.shortName}</span>
          </nav>
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <div className="d-flex align-items-center gap-3 mb-2">
                <span className="icon-3d" style={{ ['--c' as string]: p.accent }}><Icon name={p.icon} size={26} /></span>
                <span className="chip blue">{categories[p.category].label}</span>
                {p.audience.map((a) => <span key={a} className="chip">{a}</span>)}
              </div>
              <h1>{p.name}</h1>
              <p className="lead" style={{ fontSize: '1.2rem', color: 'var(--ink)', fontWeight: 600 }}>{p.tagline}</p>
              <p className="text-muted-2">{p.summary}</p>
              <div className="d-flex flex-wrap gap-2 mt-4">
                <a href="#request-demo" className="btn btn-primary btn-lg"><CalendarCheck size={18} /> Request a demo</a>
                <a href="#demo" className="btn btn-light-outline btn-lg"><PlayCircle size={18} /> {p.video ? 'Watch demo' : 'See preview'}</a>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-4">
                {p.industries.map((i) => <span key={i} className="chip"><Building2 size={13} /> {i}</span>)}
              </div>
            </div>
            <div className="col-lg-6">
              {hasShots ? (
                <BrowserFrame src={productImage(p.slug, p.screenshots[0].file)} alt={`${p.shortName} – ${p.screenshots[0].caption}`} url={p.shortName} eager />
              ) : (
                <PreviewMock kind={p.preview!} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      <div style={{ borderBottom: '1px solid var(--line)', background: '#fff', position: 'sticky', top: 'var(--nav-h)', zIndex: 900 }}>
        <div className="container">
          <nav aria-label="On this page" className="d-flex gap-1 overflow-auto py-2" style={{ scrollbarWidth: 'none' }}>
            {sections.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="btn btn-sm" style={{ color: 'var(--muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</a>
            ))}
          </nav>
        </div>
      </div>

      {/* Overview */}
      <section className="section" id="overview">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-7 reveal">
              <span className="eyebrow">Product overview</span>
              <h2 className="mt-3 mb-4" style={{ fontSize: 'clamp(1.6rem,3vw,2.3rem)' }}>What {p.shortName} does for your business</h2>
              {p.intro.map((t) => <p key={t.slice(0, 20)} className="text-muted-2" style={{ fontSize: '1.04rem' }}>{t}</p>)}
            </div>
            <div className="col-lg-5 reveal">
              <div className="card-x card-pad">
                <h3 className="h5 mb-3">Key highlights</h3>
                <CheckList items={p.highlights} />
                <hr style={{ borderColor: 'var(--line)', opacity: 1 }} />
                <h3 className="h6 mb-2">Business benefits</h3>
                <div className="row g-3">
                  {p.benefits.map((b) => (
                    <div key={b.title} className="col-sm-6">
                      <strong className="d-block" style={{ fontSize: '.93rem' }}>{b.title}</strong>
                      <span className="text-muted-2" style={{ fontSize: '.85rem' }}>{b.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section className="section bg-soft" id="demo">
        <div className="container">
          <SectionHead eyebrow="Product demo" title={`See ${p.shortName} in action`} text={p.video ? 'A short walkthrough of the real application and its key modules. Book a live demo to see it with your own data.' : 'A live walkthrough is available on request. Below is an illustrative layout built from the real modules.'} />
          <div className="row justify-content-center">
            <div className="col-lg-10 reveal">
              <DemoVideo p={p} />
              {!p.video && p.preview && <div className="mt-4"><PreviewMock kind={p.preview} /></div>}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section deco-grid" id="features">
        <div className="container">
          <SectionHead eyebrow="Main features" title="Everything included, out of the box" text={`The capabilities that make ${p.shortName} work for your team from day one.`} />
          <div className="row g-4">
            {p.features.map((f, i) => (
              <div key={f.title} className="col-md-6 col-lg-4 reveal" style={{ ['--d' as string]: `${(i % 3) * 0.06}s` }}>
                <div className="card-x hover card-pad feat-card">
                  <span className="feat-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="icon-3d mb-3" style={{ ['--c' as string]: p.accent }}><Icon name={f.icon} size={24} /></span>
                  <h3 className="h5">{f.title}</h3>
                  <p className="text-muted-2 m-0" style={{ fontSize: '.94rem' }}>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section bg-soft" id="how-it-works">
        <div className="container">
          <SectionHead eyebrow="How it works" title={`Getting started with ${p.shortName}`} text="A simple path from set-up to daily use – we help you with every step." />
          <ProcessSteps steps={p.workflow} />
        </div>
      </section>

      {/* Modules */}
      <PhotoSection image={p.photo} className="section" id="modules">
        <div className="container">
          <SectionHead eyebrow="Modules & functionality" title="How the application is organised" text="Every module works together on one database – no double entry." />
          <div className="row g-4">
            {p.modules.map((m, i) => (
              <div key={m.name} className="col-md-6 col-lg-3 reveal" style={{ ['--d' as string]: `${i * 0.06}s` }}>
                <div className="glass-card">
                  <div className="d-flex align-items-center gap-2 mb-3"><span className="icon-3d sm" style={{ ['--c' as string]: p.accent }}><Icon name={p.features[i % p.features.length].icon} size={18} /></span><h3 className="h6 text-uppercase m-0" style={{ letterSpacing: '.08em', color: '#fff' }}>{m.name}</h3></div>
                  <ul className="list-unstyled d-grid gap-2 m-0">
                    {m.items.map((it) => <li key={it} className="d-flex gap-2" style={{ fontSize: '.9rem', color: '#dfe7ff' }}><CheckCircle2 size={16} style={{ color: '#7fb1ff', flex: 'none', marginTop: 3 }} /> {it}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PhotoSection>

      {/* Screenshots */}
      {hasShots && (
        <section className="section" id="screenshots">
          <div className="container">
            <SectionHead eyebrow="Screenshots" title={p.illustrative ? 'Designed screens of the application' : 'Real screens from the application'} text={p.illustrative ? 'Illustrative screen designs based on the real modules (sample data). Click to enlarge – a live demo shows the working software.' : 'Click any screenshot to view it full size. Use arrow keys to browse.'} />
            <Gallery slug={p.slug} name={p.shortName} items={p.screenshots} />
          </div>
        </section>
      )}

      {/* Technical + suitable for + deployment */}
      <section className={`section${hasShots ? ' bg-soft' : ''}`} id="technical">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4 reveal">
              <div className="card-x card-pad">
                <span className="icon-soft mb-3"><Server size={22} /></span>
                <h2 className="h5">Technical capabilities</h2>
                <CheckList items={p.capabilities} />
              </div>
            </div>
            <div className="col-lg-4 reveal" style={{ ['--d' as string]: '.06s' }}>
              <div className="card-x card-pad">
                <span className="icon-soft mb-3"><Building2 size={22} /></span>
                <h2 className="h5">Suitable for</h2>
                <CheckList items={p.suitableFor} />
              </div>
            </div>
            <div className="col-lg-4 reveal" style={{ ['--d' as string]: '.12s' }}>
              <div className="card-x card-pad">
                <span className="icon-soft mb-3"><Wrench size={22} /></span>
                <h2 className="h5">Deployment & customisation</h2>
                <CheckList items={p.deployment} />
                <div className="d-flex align-items-center gap-2 mt-4 text-muted-2" style={{ fontSize: '.86rem' }}>
                  <Paintbrush size={16} /> Branding, fields, reports and workflows can be tailored.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + form */}
      <section className="section" id="faq">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <SectionHead left eyebrow="FAQ" title="Frequently asked questions" />
              <div className="reveal"><FaqList items={p.faqs} /></div>
            </div>
            <div className="col-lg-7" id="request-demo">
              <SectionHead left eyebrow="Request a demo" title={`Get a live demo of ${p.shortName}`} text="Share a few details and we will schedule a walkthrough and send pricing." />
              <div className="reveal"><EnquiryForm id={`form-${p.slug}`} defaultProduct={p.slug} defaultType="Request a Demo" compact /></div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="section bg-soft">
          <div className="container">
            <SectionHead eyebrow="Related products" title="Often used together" />
            <div className="row g-4">
              {related.map((r, i) => <div key={r.slug} className="col-md-6 col-xl-4"><ProductCard p={r} delay={i * 0.06} /></div>)}
            </div>
            <div className="text-center mt-5">
              <Link to="/contact" className="btn btn-light-outline">Talk to our team <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
