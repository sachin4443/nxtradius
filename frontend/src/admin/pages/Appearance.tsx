import { useEffect, useRef, useState } from 'react';
import { Save, RotateCcw, Loader2, Monitor, Smartphone, Check } from 'lucide-react';
import { api } from '../api';
import { fonts, presets, type SiteSettings } from '../../site/settings';

type L = SiteSettings['layout'];

const layoutOptions: { key: keyof L; title: string; help: string; options: { v: string; label: string; thumb: string }[] }[] = [
  { key: 'hero', title: 'Home page hero', help: 'The first section visitors see.', options: [
    { v: 'slider', label: 'Auto slider', thumb: 'slider' }, { v: 'centered', label: 'Centered', thumb: 'centered' }, { v: 'dark', label: 'Dark photo', thumb: 'darkhero' }] },
  { key: 'header', title: 'Header', help: 'Top navigation bar style.', options: [
    { v: 'light', label: 'Light', thumb: 'hlight' }, { v: 'glass', label: 'Glass', thumb: 'hglass' }, { v: 'dark', label: 'Dark', thumb: 'hdark' }] },
  { key: 'container', title: 'Page width', help: 'Full width or a centred column.', options: [
    { v: 'fluid', label: 'Full width', thumb: 'fluid' }, { v: 'wide', label: 'Wide (1440)', thumb: 'wide' }, { v: 'boxed', label: 'Boxed (1200)', thumb: 'boxed' }] },
  { key: 'footer', title: 'Footer', help: 'Bottom of every page.', options: [
    { v: 'dark', label: 'Dark', thumb: 'fdark' }, { v: 'gradient', label: 'Gradient', thumb: 'fgrad' }, { v: 'light', label: 'Light', thumb: 'flight' }] },
  { key: 'cards', title: 'Cards', help: 'Product, service and feature cards.', options: [
    { v: 'elevated', label: 'Shadow', thumb: 'celev' }, { v: 'bordered', label: 'Border', thumb: 'cbord' }, { v: 'flat', label: 'Flat', thumb: 'cflat' }] },
  { key: 'buttons', title: 'Buttons', help: 'Shape of all buttons.', options: [
    { v: 'rounded', label: 'Rounded', thumb: 'brnd' }, { v: 'pill', label: 'Pill', thumb: 'bpill' }, { v: 'square', label: 'Square', thumb: 'bsq' }] },
];

export default function Appearance() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [saved, setSaved] = useState<SiteSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [page, setPage] = useState('/');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => { api<SiteSettings>('/settings').then((r) => { setS(r); setSaved(r); }).catch((e) => setMsg(e.message)); }, []);

  // live preview inside the iframe (the previewed page listens for these messages)
  const push = () => {
    const win = frame.current?.contentWindow;
    if (s && win) win.postMessage({ type: 'nxt-preview', settings: s }, window.location.origin);
  };
  useEffect(push, [s]);
  useEffect(() => {
    const onReady = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.type === 'nxt-preview-ready') push(); };
    window.addEventListener('message', onReady);
    return () => window.removeEventListener('message', onReady);
  });

  if (!s) return <p className="text-muted-2">{msg || 'Loading…'}</p>;
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  const setTheme = (k: keyof SiteSettings['theme'], v: string | number) => setS({ ...s, theme: { ...s.theme, [k]: v, ...(k !== 'headingFont' && k !== 'bodyFont' && k !== 'radius' && k !== 'preset' ? { preset: 'custom' } : {}) } });
  const setLayout = (k: keyof L, v: string | boolean) => setS({ ...s, layout: { ...s.layout, [k]: v } as L });
  const pick = (id: string) => { const p = presets[id]; setS({ ...s, theme: { ...s.theme, preset: id, primary: p.primary, secondary: p.secondary, accent: p.accent, dark: p.dark, background: p.background, softBackground: p.softBackground } }); };

  const save = async () => {
    setBusy(true); setMsg('');
    try { const r = await api<SiteSettings>('/settings', { method: 'PUT', json: s }); setS(r); setSaved(r); setMsg('Saved – the website now uses this design.'); }
    catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  const reset = async () => {
    if (!window.confirm('Reset theme, layout, company details and banner to the defaults?')) return;
    const r = await api<SiteSettings>('/settings/reset', { method: 'POST' }); setS(r); setSaved(r); setMsg('Defaults restored.');
  };

  const colors: [keyof SiteSettings['theme'], string][] = [['primary', 'Primary'], ['secondary', 'Secondary (gradient)'], ['accent', 'Accent'], ['dark', 'Dark / text'], ['background', 'Page background'], ['softBackground', 'Soft section background']];

  return (
    <>
      <div className="adm-head"><div><h1>Theme & layout</h1><p>Change colours, fonts and layouts. The preview updates instantly; press Save to publish.</p></div>
        <div className="d-flex gap-2 align-items-center">
          {msg && <span className="text-muted-2" style={{ fontSize: '.88rem' }}>{msg}</span>}
          <button className="btn btn-light-outline btn-sm" onClick={reset}><RotateCcw size={15} /> Defaults</button>
          <button className="btn btn-primary btn-sm" onClick={save} disabled={busy || !dirty}>{busy ? <Loader2 className="spin" size={15} /> : <Save size={15} />} {dirty ? 'Save changes' : 'Saved'}</button>
        </div>
      </div>
      <div className="row g-3">
        <div className="col-xxl-5 col-xl-6">
          <div className="adm-card mb-3">
            <h2>Colour presets</h2>
            <div className="adm-presets">
              {Object.entries(presets).map(([id, p]) => (
                <button key={id} type="button" className={s.theme.preset === id ? 'on' : ''} onClick={() => pick(id)}>
                  <span className="sw" style={{ background: `linear-gradient(120deg, ${p.primary}, ${p.secondary})` }}><i style={{ background: p.accent }} /></span>
                  {p.label} {s.theme.preset === id && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-card mb-3">
            <h2>Colours</h2>
            <div className="row g-3">
              {colors.map(([k, label]) => (
                <div key={k} className="col-sm-6">
                  <label className="form-label" htmlFor={`c-${k}`}>{label}</label>
                  <div className="d-flex gap-2"><input id={`c-${k}`} type="color" className="form-control form-control-color" value={s.theme[k] as string} onChange={(e) => setTheme(k, e.target.value)} /><input className="form-control" value={s.theme[k] as string} maxLength={7} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setTheme(k, e.target.value)} aria-label={`${label} hex`} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="adm-card mb-3">
            <h2>Typography & shape</h2>
            <div className="row g-3">
              <div className="col-sm-6"><label className="form-label" htmlFor="f-h">Heading font</label><select id="f-h" className="form-select" value={s.theme.headingFont} onChange={(e) => setTheme('headingFont', e.target.value)}>{fonts.map((f) => <option key={f}>{f}</option>)}</select></div>
              <div className="col-sm-6"><label className="form-label" htmlFor="f-b">Body font</label><select id="f-b" className="form-select" value={s.theme.bodyFont} onChange={(e) => setTheme('bodyFont', e.target.value)}>{fonts.map((f) => <option key={f}>{f}</option>)}</select></div>
              <div className="col-12"><label className="form-label" htmlFor="rad">Corner radius: {s.theme.radius}px</label><input id="rad" type="range" className="form-range" min={0} max={28} value={s.theme.radius} onChange={(e) => setTheme('radius', Number(e.target.value))} /></div>
            </div>
          </div>
          {layoutOptions.map((g) => (
            <div key={g.key} className="adm-card mb-3">
              <h2 className="mb-1">{g.title}</h2><p className="text-muted-2 mb-3" style={{ fontSize: '.85rem' }}>{g.help}</p>
              <div className="adm-layouts">
                {g.options.map((o) => (
                  <button key={o.v} type="button" className={s.layout[g.key] === o.v ? 'on' : ''} onClick={() => setLayout(g.key, o.v)} aria-pressed={s.layout[g.key] === o.v}>
                    <span className={`thumb t-${o.thumb}`}><i /><b /><u /></span>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="adm-card mb-3">
            <h2>Effects</h2>
            <div className="form-check form-switch mb-2"><input className="form-check-input" type="checkbox" id="sw-img" checked={s.layout.sectionImages} onChange={(e) => setLayout('sectionImages', e.target.checked)} /><label className="form-check-label" htmlFor="sw-img">Background photos in sections</label></div>
            <div className="form-check form-switch"><input className="form-check-input" type="checkbox" id="sw-anim" checked={s.layout.animations} onChange={(e) => setLayout('animations', e.target.checked)} /><label className="form-check-label" htmlFor="sw-anim">Animations (slider, zoom, scroll reveal)</label></div>
          </div>
        </div>
        <div className="col-xxl-7 col-xl-6">
          <div className="adm-card adm-preview-card">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h2 className="m-0">Live preview</h2>
              <div className="d-flex gap-2">
                <select className="form-select form-select-sm" style={{ width: 'auto' }} value={page} onChange={(e) => setPage(e.target.value)} aria-label="Preview page">
                  {[['/', 'Home'], ['/products', 'Products'], ['/products/nxt-radius', 'NXT Radius'], ['/services', 'Services'], ['/about', 'About'], ['/contact', 'Contact']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <div className="filter-bar"><button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')} aria-label="Desktop preview"><Monitor size={15} /></button><button type="button" className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')} aria-label="Mobile preview"><Smartphone size={15} /></button></div>
              </div>
            </div>
            <div className={`adm-preview ${device}`}>
              <iframe ref={frame} src={`${page}${page.includes('?') ? '&' : '?'}preview=1`} title="Website preview" onLoad={push} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
