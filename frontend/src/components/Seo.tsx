import { createContext, useContext, useEffect } from 'react';
import { site } from '../content/site';

export interface SeoData {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string;
  type?: 'website' | 'product' | 'article';
  jsonLd?: object | object[];
  noindex?: boolean;
}

/** During prerendering the server passes a collector; in the browser this is null. */
export const SeoCollector = createContext<{ data?: SeoData } | null>(null);

const abs = (p: string) => (p.startsWith('http') ? p : site.url + p);

export function fullTitle(title: string) {
  return title.includes(site.name) ? title : `${title} | ${site.name}`;
}

/** Builds the <head> tags for a page. Used by the prerender script. */
export function renderHeadTags(d: SeoData): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const t = esc(fullTitle(d.title));
  const desc = esc(d.description);
  const url = abs(d.path === '/' ? '/' : d.path.replace(/\/$/, ''));
  const img = abs(d.image || '/brand/og-image.png');
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${desc}">`,
    d.keywords ? `<meta name="keywords" content="${esc(d.keywords)}">` : '',
    `<link rel="canonical" href="${url}">`,
    d.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index,follow,max-image-preview:large">',
    `<meta property="og:type" content="${d.type === 'product' ? 'product' : 'website'}">`,
    `<meta property="og:site_name" content="${site.name}">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:locale" content="en_IN">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${desc}">`,
    `<meta name="twitter:image" content="${img}">`,
  ];
  const ld = d.jsonLd ? (Array.isArray(d.jsonLd) ? d.jsonLd : [d.jsonLd]) : [];
  for (const item of ld) tags.push(`<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`);
  return tags.filter(Boolean).join('\n    ');
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

export function Seo(props: SeoData) {
  const collector = useContext(SeoCollector);
  if (collector) collector.data = props;

  useEffect(() => {
    const t = fullTitle(props.title);
    document.title = t;
    setMeta('name', 'description', props.description);
    setMeta('property', 'og:title', t);
    setMeta('property', 'og:description', props.description);
    setMeta('property', 'og:url', abs(props.path));
    setMeta('property', 'og:image', abs(props.image || '/brand/og-image.png'));
    setMeta('name', 'twitter:title', t);
    setMeta('name', 'twitter:description', props.description);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = abs(props.path === '/' ? '/' : props.path.replace(/\/$/, ''));
    // structured data: replace the prerendered blocks (or the previous page's) with this page's
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    const ld = props.jsonLd ? (Array.isArray(props.jsonLd) ? props.jsonLd : [props.jsonLd]) : [];
    for (const item of ld) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoLd = '1';
      s.textContent = JSON.stringify(item);
      document.head.appendChild(s);
    }
  }, [props]);

  return null;
}

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  alternateName: site.tagline,
  url: site.url,
  logo: site.url + site.logoPng,
  email: site.email,
  address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: site.email, availableLanguage: ['English', 'Hindi'] }],
};

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});
