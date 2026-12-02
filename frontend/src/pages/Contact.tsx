import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, Code2, Briefcase, Clock, ShieldCheck, Phone, Mail, MapPin, MessageSquare } from 'lucide-react';
import { Seo, breadcrumbLd } from '../components/Seo';
import { PageHero, photo } from '../components/ui';
import { EnquiryForm } from '../components/EnquiryForm';
import { site } from '../content/site';
import { useSiteSettings } from '../site/settings';

export default function Contact() {
  const [sp] = useSearchParams();
  const product = sp.get('product') ?? undefined;
  const type = sp.get('type') ?? undefined;
  const { company: c } = useSiteSettings();

  const cards = [
    { icon: CalendarCheck, color: '#1f5eff', title: 'Product demo enquiry', text: 'See any product live with a walkthrough tailored to your business.', type: 'Request a Demo' },
    { icon: Briefcase, color: '#ea580c', title: 'Business & pricing enquiry', text: 'Licence, set-up, hosting and support pricing – clear and in writing.', type: 'Pricing Enquiry' },
    { icon: Code2, color: '#7c3aed', title: 'Custom development enquiry', text: 'Customise a product or build new software or ERP around your process.', type: 'Customization' },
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
        lead="Send us your requirement using the form – it reaches our team directly and you receive a confirmation."
        image="office-window"
      />
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="row g-4 mb-5">
            {cards.map((k, i) => (
              <div key={k.title} className="col-md-4 reveal" style={{ ['--d' as string]: `${i * 0.06}s` }}>
                <a href={`?type=${encodeURIComponent(k.type)}${product ? `&product=${product}` : ''}#contact-form`} className="card-x hover card-pad d-block text-reset">
                  <span className="icon-3d mb-3" style={{ ['--c' as string]: k.color }}><k.icon size={24} /></span>
                  <h2 className="h5">{k.title}</h2>
                  <p className="text-muted-2 m-0" style={{ fontSize: '.93rem' }}>{k.text}</p>
                </a>
              </div>
            ))}
          </div>
          <div className="row g-5">
            <div className="col-lg-4 order-lg-2">
              <div className="sticky-side d-grid gap-3">
                <div className="img-frame" style={{ aspectRatio: '16 / 10' }}>
                  <img src={photo('phone-laptop', true)} alt="Customer support" loading="lazy" />
                  <div className="tag"><span className="icon-3d sm" style={{ ['--c' as string]: '#059669' }}><MessageSquare size={18} /></span> We’re here to help</div>
                </div>
                <div className="card-x card-pad">
                  <h2 className="h5 mb-3">How we respond</h2>
                  <ul className="list-unstyled d-grid gap-3 m-0">
                    <li className="d-flex gap-3"><span className="icon-soft"><Clock size={20} /></span><div><strong className="d-block">Response time</strong><span className="text-muted-2">Within one business day (Mon–Sat)</span></div></li>
                    <li className="d-flex gap-3"><span className="icon-soft"><CalendarCheck size={20} /></span><div><strong className="d-block">Live demo</strong><span className="text-muted-2">Online session at a time that suits you</span></div></li>
                    <li className="d-flex gap-3"><span className="icon-soft"><ShieldCheck size={20} /></span><div><strong className="d-block">Your privacy</strong><span className="text-muted-2">Your details are used only to answer your enquiry.</span></div></li>
                    {c.publicPhone && <li className="d-flex gap-3"><span className="icon-soft"><Phone size={20} /></span><div><strong className="d-block">Phone</strong><a href={`tel:${c.publicPhone.replace(/[^\d+]/g, '')}`}>{c.publicPhone}</a></div></li>}
                    {c.publicEmail && <li className="d-flex gap-3"><span className="icon-soft"><Mail size={20} /></span><div><strong className="d-block">Email</strong><a href={`mailto:${c.publicEmail}`} style={{ wordBreak: 'break-all' }}>{c.publicEmail}</a></div></li>}
                    {c.address && <li className="d-flex gap-3"><span className="icon-soft"><MapPin size={20} /></span><div><strong className="d-block">Office</strong><span className="text-muted-2">{c.address}</span></div></li>}
                  </ul>
                </div>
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
