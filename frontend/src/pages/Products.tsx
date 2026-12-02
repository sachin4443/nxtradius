import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X, Check, Minus } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, CtaBand, SectionHead } from '../components/ui';
import { ProductCard } from '../components/ProductCard';
import { categories, products } from '../content/products';
import type { CategoryKey } from '../content/types';
import { site } from '../content/site';

const compareRows: { label: string; test: (slug: string) => boolean | string }[] = [
  { label: 'Category', test: (s) => categories[products.find((p) => p.slug === s)!.category].label },
  { label: 'Multi-tenant / multi-site', test: (s) => ['nxt-radius', 'nxt-hotspot', 'nxt-inventory'].includes(s) },
  { label: 'Customer / employee self-service', test: (s) => ['nxt-radius', 'nxt-hotspot', 'nxt-payroll', 'nxt-commerce', 'nxt-isp-crm', 'nxt-tasks'].includes(s) },
  { label: 'Online payments', test: (s) => ['nxt-radius', 'nxt-hotspot', 'nxt-commerce'].includes(s) },
  { label: 'Excel import / export', test: (s) => ['nxt-radius', 'nxt-payroll', 'nxt-tasks', 'nxt-inventory'].includes(s) },
  { label: 'Role-based access & audit log', test: () => true },
  { label: 'Live demo available', test: () => true },
];

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const cat = (sp.get('category') as CategoryKey | null) ?? null;

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (!t) return true;
      const hay = [p.name, p.summary, p.tagline, ...p.highlights, ...p.industries, ...p.tech, categories[p.category].label, ...p.features.map((f) => f.title)].join(' ').toLowerCase();
      return t.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [q, cat]);

  const setCat = (c: CategoryKey | null) => {
    const n = new URLSearchParams(sp);
    if (c) n.set('category', c);
    else n.delete('category');
    setSp(n, { replace: true });
  };

  const usedCats = (Object.keys(categories) as CategoryKey[]).filter((c) => products.some((p) => p.category === c));

  return (
    <>
      <Seo
        title="Software Products – ISP, Hotspot, CRM, Payroll, HR, Inventory, Task & E-commerce"
        description="Explore NXT RADIUS software products: ISP billing & RADIUS, WiFi hotspot, ISP sales CRM, payroll & HRMS, HR management, inventory ERP, task management, e-commerce and NXT LifeVault."
        keywords="business software products, ISP software, payroll software, inventory software, task management software, ecommerce software"
        path="/products"
        jsonLd={[
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/products/${p.slug}`, name: p.name })),
          },
        ]}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/products', label: 'Products' }]}
        eyebrow={`${products.length} ready-to-deploy products`}
        title={<>Software products for <span className="text-gradient">real business operations</span></>}
        lead="Every product below is already built. Filter by category or search by feature, then watch the demo or ask us for a live walkthrough."
        image="dashboard-laptop"
      >
        <div className="row g-3 mt-3 align-items-center">
          <div className="col-lg-5">
            <div className="search-box">
              <Search size={18} />
              <label htmlFor="product-search" className="visually-hidden">Search products</label>
              <input id="product-search" type="search" className="form-control form-control-lg" placeholder="Search e.g. MikroTik, PF, Tally, vouchers…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="col-lg-7">
            <div className="filter-bar" role="group" aria-label="Filter by category">
              <button type="button" className={!cat ? 'on' : ''} aria-pressed={!cat} onClick={() => setCat(null)}>All</button>
              {usedCats.map((c) => (
                <button key={c} type="button" className={cat === c ? 'on' : ''} aria-pressed={cat === c} onClick={() => setCat(c)}>{categories[c].label}</button>
              ))}
            </div>
          </div>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <p className="text-muted-2 mb-4" aria-live="polite">
            Showing <strong>{list.length}</strong> of {products.length} products{cat ? ` in ${categories[cat].label}` : ''}{q ? ` matching “${q}”` : ''}.
          </p>
          {list.length ? (
            <div className="row g-4">
              {list.map((p, i) => <div key={p.slug} className="col-md-6 col-xl-4"><ProductCard p={p} delay={(i % 3) * 0.06} /></div>)}
            </div>
          ) : (
            <div className="card-x card-pad text-center">
              <h2 className="h5">No product matches your search</h2>
              <p className="text-muted-2">We also build custom software – tell us what you need.</p>
              <div className="d-flex gap-2 justify-content-center">
                <button type="button" className="btn btn-light-outline btn-sm" onClick={() => { setQ(''); setCat(null); }}><X size={15} /> Clear filters</button>
                <Link to="/contact?product=custom-software&type=Customization" className="btn btn-primary btn-sm">Ask about custom software</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section bg-soft" id="compare">
        <div className="container">
          <SectionHead eyebrow="Compare" title="Which product fits your business?" text="A quick side-by-side of key capabilities. Ask us if you are unsure – we will recommend honestly." />
          <div className="card-x reveal" style={{ overflowX: 'auto' }}>
            <table className="table mb-0" style={{ minWidth: 980, fontSize: '.88rem' }}>
              <thead>
                <tr>
                  <th scope="col" style={{ padding: 16 }}>Capability</th>
                  {products.map((p) => <th key={p.slug} scope="col" style={{ padding: 16 }}><Link to={`/products/${p.slug}`}>{p.shortName}</Link></th>)}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" style={{ padding: '14px 16px', fontWeight: 700 }}>{r.label}</th>
                    {products.map((p) => {
                      const v = r.test(p.slug);
                      return (
                        <td key={p.slug} style={{ padding: '14px 16px', color: 'var(--muted)' }}>
                          {typeof v === 'string' ? v : v ? <Check size={18} color="#16a34a" aria-label="Yes" /> : <Minus size={18} color="#c3cbe0" aria-label="No" />}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
