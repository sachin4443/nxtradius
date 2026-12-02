import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, Bot, Loader2, PhoneCall, CheckCircle2, Sparkles } from 'lucide-react';

interface Turn { role: 'user' | 'assistant'; text: string; links?: { label: string; url: string }[]; suggestions?: string[]; lead?: boolean }
interface Reply { reply: string; links: { label: string; url: string }[]; suggestions: string[]; askLead: boolean; interest?: string | null; ai: boolean }

const KEY = 'nxt-chat-v1';
const GREETING: Turn = {
  role: 'assistant',
  text: 'Namaste! 🙏 I’m the **NXT Assistant**.\nAsk me about our ISP billing & RADIUS software, WiFi hotspot, payroll & HR, inventory ERP, tasks, e-commerce or custom development.',
  suggestions: ['ISP / RADIUS software', 'WiFi hotspot', 'Payroll & HR', 'Custom software / ERP'],
};

/** Renders **bold**, line breaks and bullet lines safely (no HTML injection). */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        const parts: ReactNode[] = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) => (p.startsWith('**') && p.endsWith('**') ? <strong key={j}>{p.slice(2, -2)}</strong> : <span key={j}>{p}</span>));
        return line.trim() === '' ? <div key={i} style={{ height: 6 }} /> : <div key={i} className={/^\s*([•\-*]|\d+\.)\s/.test(line) ? 'ch-li' : ''}>{parts}</div>;
      })}
    </>
  );
}

export function ChatWidget() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [interest, setInterest] = useState<string | null>(null);
  const [leadState, setLeadState] = useState<'none' | 'asked' | 'saved'>('none');
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.location.search.includes('preview=1')) return;
    fetch('/api/chat/config').then((r) => (r.ok ? r.json() : null)).then((c) => setEnabled(!!c?.enabled)).catch(() => {});
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
      if (saved?.turns?.length) { setTurns(saved.turns); setLeadState(saved.leadState ?? 'none'); setInterest(saved.interest ?? null); }
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem(KEY + '-teaser'); } catch { /* ignore */ }
    if (seen) return;
    const t = setTimeout(() => { setTeaser(true); try { sessionStorage.setItem(KEY + '-teaser', '1'); } catch { /* ignore */ } }, 6000);
    return () => clearTimeout(t);
  }, [enabled]);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ turns: turns.slice(-30), leadState, interest })); } catch { /* ignore */ } }, [turns, leadState, interest]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [turns, busy, open]);

  if (!enabled) return null;

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...turns, { role: 'user' as const, text: q }];
    setTurns(next); setInput(''); setBusy(true); setTeaser(false);
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.map(({ role, text }) => ({ role, text })) }) });
      const r = (await res.json()) as Reply;
      if (!res.ok) throw new Error();
      if (r.interest) setInterest(r.interest);
      const userCount = next.filter((t) => t.role === 'user').length;
      const askLead = leadState === 'none' && (r.askLead || userCount >= 3);
      setTurns([...next, { role: 'assistant', text: r.reply, links: r.links, suggestions: r.suggestions, lead: askLead }]);
      if (askLead) setLeadState('asked');
    } catch {
      setTurns([...next, { role: 'assistant', text: 'Sorry, I could not answer right now. Please use the contact form and our team will reply quickly.', links: [{ label: 'Contact us', url: '/contact' }] }]);
    } finally { setBusy(false); }
  };

  return (
    <>
      {teaser && !open && (
        <button type="button" className="ch-teaser" onClick={() => { setOpen(true); setTeaser(false); }}>
          <span className="ch-x" role="button" tabIndex={0} aria-label="Dismiss" onClick={(e) => { e.stopPropagation(); setTeaser(false); }}>×</span>
          <strong>Namaste! 🙏</strong> Looking for ISP, HR, ERP or custom software? Ask me anything.
        </button>
      )}
      <button type="button" className={`ch-fab${open ? ' open' : ''}`} aria-label={open ? 'Close chat' : 'Chat with us'} aria-expanded={open} onClick={() => { setOpen((v) => !v); setTeaser(false); }}>
        {open ? <X size={24} /> : <MessageCircle size={26} />}
        {!open && <span className="ch-ping" aria-hidden="true" />}
      </button>
      {open && (
        <section className="ch-panel" role="dialog" aria-label="NXT Assistant chat">
          <header className="ch-head">
            <span className="ch-av"><Bot size={20} /></span>
            <div><strong>NXT Assistant</strong><span><i className="dot-live" /> Online · replies instantly</span></div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}><X size={18} /></button>
          </header>
          <div className="ch-list" ref={list} aria-live="polite">
            {turns.map((t, i) => (
              <div key={i} className={`ch-msg ${t.role}`}>
                <div className="ch-bubble"><Rich text={t.text} /></div>
                {t.links && t.links.length > 0 && (
                  <div className="ch-links">{t.links.map((l) => <Link key={l.url} to={l.url} onClick={() => window.innerWidth < 576 && setOpen(false)}>{l.label} →</Link>)}</div>
                )}
                {t.lead && leadState !== 'saved' && i === turns.length - 1 && <LeadCard interest={interest} transcript={turns} onSaved={(name) => { setLeadState('saved'); setTurns((x) => [...x, { role: 'assistant', text: `Thank you, ${name}! 🙏 Our team will call you shortly. Anything else I can help with?` }]); }} />}
                {t.suggestions && i === turns.length - 1 && !busy && (
                  <div className="ch-sugg">{t.suggestions.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}</div>
                )}
              </div>
            ))}
            {busy && <div className="ch-msg assistant"><div className="ch-bubble ch-typing"><i /><i /><i /></div></div>}
          </div>
          <form className="ch-input" onSubmit={(e: FormEvent) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" maxLength={500} aria-label="Your message" />
            <button type="submit" disabled={!input.trim() || busy} aria-label="Send">{busy ? <Loader2 size={18} className="spin" /> : <Send size={18} />}</button>
          </form>
          {leadState !== 'saved' && (
            <button type="button" className="ch-callback" onClick={() => { setLeadState('asked'); setTurns((x) => [...x, { role: 'assistant', text: 'Sure! Please share your details and our team will call you back.', lead: true }]); }}>
              <PhoneCall size={14} /> Request a call back
            </button>
          )}
        </section>
      )}
    </>
  );
}

function LeadCard({ interest, transcript, onSaved }: { interest: string | null; transcript: Turn[]; onSaved: (name: string) => void }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr('Please enter your name.');
    if (!/^\d{7,15}$/.test(mobile.replace(/[\s()+-]/g, ''))) return setErr('Please enter a valid mobile number.');
    setBusy(true); setErr('');
    try {
      const res = await fetch('/api/chat/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mobile, email, interest, website: hp, transcript: transcript.map(({ role, text }) => ({ role, text })) }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message ?? 'Could not save – please try again.');
      onSaved(name.split(' ')[0]);
    } catch (ex) { setErr((ex as Error).message); } finally { setBusy(false); }
  };
  return (
    <form className="ch-lead" onSubmit={submit}>
      <div className="ch-lead-t"><Sparkles size={15} /> Get a call back with demo & pricing</div>
      <input placeholder="Your name *" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} aria-label="Your name" autoComplete="name" />
      <input placeholder="Mobile number *" value={mobile} onChange={(e) => setMobile(e.target.value)} maxLength={20} inputMode="tel" aria-label="Mobile number" autoComplete="tel" />
      <input placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} type="email" aria-label="Email" autoComplete="email" />
      <input className="hp-field" tabIndex={-1} aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} autoComplete="off" />
      {err && <div className="ch-err">{err}</div>}
      <button type="submit" disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />} Request call back</button>
      <small>We use your details only to contact you about this request.</small>
    </form>
  );
}
