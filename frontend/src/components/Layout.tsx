import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BackToTop, useTrackPageViews } from './Extras';
import { ChatWidget } from './ChatWidget';
import { useSiteSettings } from '../site/settings';
import { Link } from 'react-router-dom';

/** Adds the "in" class to .reveal elements when they scroll into view. */
function useReveal(key: string) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
      document.querySelectorAll('.photo-section').forEach((el) => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add(e.target.classList.contains('photo-section') ? 'in-view' : 'in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    const scan = () => document.querySelectorAll('.reveal:not(.in), .photo-section:not(.in-view)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}

export function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  useReveal(pathname);
  useTrackPageViews();

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Announcement />
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <ChatWidget />
    </>
  );
}

function Announcement() {
  const { announcement: a } = useSiteSettings();
  if (!a.enabled || !a.text) return null;
  return (
    <div className="announce" role="note">
      {a.text}{' '}
      {a.link && (a.link.startsWith('/') ? <Link to={a.link}>Learn more →</Link> : <a href={a.link} rel="noopener noreferrer">Learn more →</a>)}
    </div>
  );
}
