import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Solutions from './pages/Solutions';
import Services from './pages/Services';
import Careers from './pages/Careers';
import Partners from './pages/Partners';
import { SiteSettingsProvider } from './site/settings';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';
import { products } from './content/products';

// The admin panel is a separate, lazily loaded bundle (never prerendered).
const AdminApp = lazy(() => import('./admin/AdminApp'));

/** Every URL that is prerendered to static HTML (also used for sitemap.xml). */
export const staticRoutes = ['/', '/products', ...products.map((p) => `/products/${p.slug}`), '/services', '/solutions', '/partners', '/careers', '/about', '/contact', '/privacy'];

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
      <Route element={<SiteSettingsProvider><Layout /></SiteSettingsProvider>}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="solutions" element={<Solutions />} />
        <Route path="partners" element={<Partners />} />
        <Route path="careers" element={<Careers />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
