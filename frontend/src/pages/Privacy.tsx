import { Seo } from '../components/Seo';
import { PageHero } from '../components/ui';
import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy Policy" description="How NXT RADIUS handles the information you send through the enquiry forms on this website." path="/privacy" />
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { to: '/privacy', label: 'Privacy policy' }]} title="Privacy policy" lead="Short and plain: what we collect through this website and what we do with it." />
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <h2 className="h4">What we collect</h2>
          <p className="text-muted-2">When you submit an enquiry form we receive your name, company name, email address, mobile number, the product and enquiry type you selected and your message, together with the page you sent it from and your IP address (used only for spam protection).</p>
          <h2 className="h4 mt-4">How we use it</h2>
          <p className="text-muted-2">Your enquiry is delivered by email to our sales team so we can reply, arrange a demo or send pricing. We send you one confirmation email. We do not sell or share your details with third parties and we do not add you to marketing lists without asking.</p>
          <h2 className="h4 mt-4">Storage</h2>
          <p className="text-muted-2">Enquiries are stored securely in our own database and email inbox, accessible only to our team, so we can follow up. The website does not use advertising or tracking cookies.</p>
          <h2 className="h4 mt-4">Your choices</h2>
          <p className="text-muted-2">To ask what we hold about you or to have your enquiry deleted, send a request through our <Link to="/contact?type=General%20Enquiry">contact form</Link>.</p>
        </div>
      </section>
    </>
  );
}
