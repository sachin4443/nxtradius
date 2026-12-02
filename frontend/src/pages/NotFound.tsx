import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';

export default function NotFound() {
  return (
    <section className="section text-center">
      <Seo title="Page not found" description="The page you are looking for does not exist." path="/404" noindex />
      <div className="container" style={{ maxWidth: 640 }}>
        <span className="eyebrow">Error 404</span>
        <h1 className="mt-3">This page took a different route</h1>
        <p className="text-muted-2">The page you are looking for has moved or never existed. Try one of these instead.</p>
        <div className="d-flex gap-2 justify-content-center flex-wrap mt-4">
          <Link to="/" className="btn btn-primary">Go home <ArrowRight size={16} /></Link>
          <Link to="/products" className="btn btn-light-outline">Browse products</Link>
          <Link to="/contact" className="btn btn-light-outline">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
