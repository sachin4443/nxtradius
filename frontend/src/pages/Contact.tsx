import { useSearchParams } from 'react-router-dom';
import { Mail, CalendarCheck, Code2, Briefcase, Clock, ShieldCheck } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero } from '../components/ui';
import { EnquiryForm } from '../components/EnquiryForm';
import { site } from '../content/site';

export default function Contact() {
  const [sp] = useSearchParams();
  const product = sp.get('product') ?? undefined;
  const type = sp.get('type') ?? undefined;

  const cards = [
    { icon: CalendarCheck, title: 'Product demo enquiry', text: 'See any product live with a walkthrough tailored to your business.', type: 'Request a Demo' },
    { icon: Briefcase, title: 'Business & pricing enquiry', text: 'Licence, set-up, hosting and support pricing – clear and in writing.', type: 'Pricing Enquiry' },
    { icon: Code2, title: 'Custom development enquiry', text: 'Customise a product or build new software around your process.', type: 'Customization' },
  ];

  return (
    <>
      <Seo
        title="Contact Us – Request a Demo, Pricing or Custom Software"
        description="Contact NXT RADIUS for a product demo, pricing, purchase, customisation or technical support. Send your requirement and we reply within one business day."
        path="/contact"
        jsonLd={[
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
          { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact NXT RADIUS', url: `${site.url}/contact` },
        ]}
      />
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/contact', label: 'Contact' }]}
        eyebrow="Contact us"
        title={<>Let’s talk about <span className="text-gradient">your requirement</span></>}
        lead="Send us your requirement using the form. It goes directly to our team’s inbox and you receive a confirmation email."
      />
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="row g-4 mb-5">
            {cards.map((c, i) => (
              <div key={c.title} className="col-md-4 reveal" style={{ ['--d' as string]: `${i * 0.06}s` }}>
                <a href={`?type=${encodeURIComponent(c.type)}${product ? `&product=${product}` : ''}#contact-form`} className="card-x hover card-pad d-block text-reset">
                  <span className="icon-soft mb-3"><c.icon size={22} /></span>
                  <h2 className="h5">{c.title}</h2>
                  <p className="text-muted-2 m-0" style={{ fontSize: '.93rem' }}>{c.text}</p>
                </a>
              </div>
            ))}
          </div>
          <div className="row g-5">
            <div className="col-lg-4 order-lg-2">
              <div className="card-x card-pad sticky-side">
                <h2 className="h5 mb-3">Contact information</h2>
                <ul className="list-unstyled d-grid gap-3 m-0">
                  <li className="d-flex gap-3"><span className="icon-soft"><Mail size={20} /></span><div><strong className="d-block">Email</strong><a href={`mailto:${site.email}`} style={{ wordBreak: 'break-all' }}>{site.email}</a></div></li>
                  <li className="d-flex gap-3"><span className="icon-soft"><Clock size={20} /></span><div><strong className="d-block">Response time</strong><span className="text-muted-2">Within one business day (Mon–Sat)</span></div></li>
                  <li className="d-flex gap-3"><span className="icon-soft"><ShieldCheck size={20} /></span><div><strong className="d-block">Your privacy</strong><span className="text-muted-2">We use your details only to answer this enquiry.</span></div></li>
                </ul>
              </div>
            </div>
            <div className="col-lg-8 order-lg-1" id="contact-form">
              <EnquiryForm id="contact" defaultProduct={product} defaultType={type} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
