import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App, { staticRoutes } from './App';
import { SeoCollector, renderHeadTags, type SeoData } from './components/Seo';
import { products } from './content/products';

export { staticRoutes, products };
export { services } from './content/services';
export { solutions } from './content/site';

/** Renders one route to HTML and returns the markup plus the <head> tags. */
export async function render(url: string): Promise<{ html: string; head: string }> {
  const collector: { data?: SeoData } = {};
  const { prelude } = await prerender(
    <SeoCollector.Provider value={collector}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </SeoCollector.Provider>,
  );
  const html = await new Response(prelude).text();
  return { html, head: collector.data ? renderHeadTags(collector.data) : '' };
}
