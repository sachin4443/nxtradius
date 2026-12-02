import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface SiteSettings {
  theme: { preset: string; primary: string; secondary: string; accent: string; dark: string; background: string; softBackground: string; headingFont: string; bodyFont: string; radius: number };
  layout: { container: 'fluid' | 'wide' | 'boxed'; header: 'light' | 'glass' | 'dark'; hero: 'slider' | 'centered' | 'dark'; footer: 'dark' | 'gradient' | 'light'; cards: 'elevated' | 'bordered' | 'flat'; buttons: 'rounded' | 'pill' | 'square'; sectionImages: boolean; animations: boolean };
  company: { name: string; tagline: string; publicEmail: string; publicPhone: string; address: string; linkedIn: string; facebook: string; instagram: string; youTube: string; x: string };
  announcement: { enabled: boolean; text: string; link: string };
  stats: { value: number; suffix: string; label: string; icon: string }[];
}

export const defaultSettings: SiteSettings = {
  theme: { preset: 'nxt-blue', primary: '#1f5eff', secondary: '#6c4cf5', accent: '#ff7a1a', dark: '#0a1633', background: '#ffffff', softBackground: '#f5f7fc', headingFont: 'Sora', bodyFont: 'Manrope', radius: 18 },
  layout: { container: 'fluid', header: 'light', hero: 'slider', footer: 'dark', cards: 'elevated', buttons: 'rounded', sectionImages: true, animations: true },
  company: { name: 'NXT RADIUS', tagline: 'Network eXcellence & Technology', publicEmail: '', publicPhone: '', address: '', linkedIn: '', facebook: '', instagram: '', youTube: '', x: '' },
  announcement: { enabled: false, text: '', link: '' },
  stats: [
    { value: 9, suffix: '', label: 'ready-to-deploy products', icon: 'Boxes' },
    { value: 10, suffix: '', label: 'development services', icon: 'Sparkles' },
    { value: 8, suffix: '', label: 'industries served', icon: 'Building2' },
    { value: 2, suffix: '', label: 'NAS vendors automated', icon: 'Router' },
  ],
};

export const fonts = ['Sora', 'Manrope', 'Inter', 'Poppins', 'Plus Jakarta Sans', 'Outfit', 'DM Sans', 'Montserrat', 'Nunito Sans', 'Lato', 'Urbanist', 'Lexend'];

export const presets: Record<string, { label: string; primary: string; secondary: string; accent: string; dark: string; background: string; softBackground: string }> = {
  'nxt-blue': { label: 'NXT Blue', primary: '#1f5eff', secondary: '#6c4cf5', accent: '#ff7a1a', dark: '#0a1633', background: '#ffffff', softBackground: '#f5f7fc' },
  'royal-purple': { label: 'Royal Purple', primary: '#7c3aed', secondary: '#db2777', accent: '#f59e0b', dark: '#1e1033', background: '#ffffff', softBackground: '#faf7ff' },
  'ocean-teal': { label: 'Ocean Teal', primary: '#0891b2', secondary: '#2563eb', accent: '#f97316', dark: '#082f49', background: '#ffffff', softBackground: '#f0fbff' },
  sunset: { label: 'Sunset', primary: '#ea580c', secondary: '#db2777', accent: '#1f5eff', dark: '#1c1917', background: '#ffffff', softBackground: '#fff8f3' },
  midnight: { label: 'Midnight Indigo', primary: '#4f46e5', secondary: '#0ea5e9', accent: '#22c55e', dark: '#0b1020', background: '#ffffff', softBackground: '#f4f5fb' },
  emerald: { label: 'Emerald', primary: '#059669', secondary: '#0d9488', accent: '#f59e0b', dark: '#052e2b', background: '#ffffff', softBackground: '#f2fbf7' },
};

const mix = (hex: string, white: number) => {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  const m = (v: number) => Math.round(v + (255 - v) * white).toString(16).padStart(2, '0');
  return `#${m(n(1))}${m(n(3))}${m(n(5))}`;
};

export function cssVariables(s: SiteSettings) {
  const t = s.theme;
  return `:root{--blue:${t.primary};--blue-2:${mix(t.primary, 0.25)};--violet:${t.secondary};--orange:${t.accent};--navy:${t.dark};--ink:${t.dark};--bg:${t.background};--soft:${t.softBackground};--soft-2:${mix(t.primary, 0.92)};--soft-line:${mix(t.primary, 0.82)};--grad:linear-gradient(120deg,${t.primary} 0%,${t.secondary} 100%);--radius:${t.radius}px;--font-head:'${t.headingFont}',system-ui,sans-serif;--font-body:'${t.bodyFont}',system-ui,sans-serif}`;
}

export function fontsHref(s: SiteSettings) {
  const fams = [...new Set([s.theme.headingFont, s.theme.bodyFont])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800`);
  return `https://fonts.googleapis.com/css2?${fams.join('&')}&display=swap`;
}

/** Applies theme + layout to the document (used in dev mode and for live preview in the admin panel). */
export function applySettings(s: SiteSettings, el: HTMLElement = document.documentElement) {
  const doc = el.ownerDocument;
  let style = doc.getElementById('site-theme') as HTMLStyleElement | null;
  if (!style) { style = doc.createElement('style'); style.id = 'site-theme'; doc.head.appendChild(style); }
  style.textContent = cssVariables(s);
  let link = doc.getElementById('site-fonts') as HTMLLinkElement | null;
  if (!link) { link = doc.createElement('link'); link.id = 'site-fonts'; link.rel = 'stylesheet'; doc.head.appendChild(link); }
  link.href = fontsHref(s);
  const l = s.layout;
  Object.assign(el.dataset, { container: l.container, header: l.header, hero: l.hero, footer: l.footer, cards: l.cards, buttons: l.buttons, sectionImages: l.sectionImages ? 'on' : 'off', animations: l.animations ? 'on' : 'off' });
}

function readInjected(): SiteSettings | null {
  try {
    const el = document.getElementById('site-config');
    return el?.textContent ? (JSON.parse(el.textContent) as SiteSettings) : null;
  } catch {
    return null;
  }
}

const Ctx = createContext<SiteSettings>(defaultSettings);
export const useSiteSettings = () => useContext(Ctx);

/** Starts with defaults (same as the prerendered HTML), then switches to the real settings after hydration. */
export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<SiteSettings>(defaultSettings);
  useEffect(() => {
    const preview = window.parent !== window && window.location.search.includes('preview=1');
    const injected = readInjected();
    if (preview) {
      // admin live preview: the admin page pushes unsaved settings via postMessage
      const onMsg = (e: MessageEvent) => {
        if (e.origin !== window.location.origin || e.data?.type !== 'nxt-preview') return;
        const next = e.data.settings as SiteSettings;
        applySettings(next);
        setS(next);
      };
      window.addEventListener('message', onMsg);
      window.parent.postMessage({ type: 'nxt-preview-ready' }, window.location.origin);
      if (injected) setS(injected);
      return () => window.removeEventListener('message', onMsg);
    }
    if (injected) { setS(injected); return; }
    // Vite dev server: nothing injected – fetch and apply.
    fetch('/api/site-settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: SiteSettings | null) => { if (d) { setS(d); applySettings(d); } })
      .catch(() => {});
  }, []);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}
