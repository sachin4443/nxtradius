import { useEffect, useState } from 'react';
import { Save, Loader2, Send, Mail, Bot, CheckCircle2, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { api } from '../api';

interface Data {
  smtpHost: string; smtpPort: number; smtpUseStartTls: boolean; smtpUsername: string; smtpPasswordSet: boolean; smtpFromAddress: string; smtpFromName: string;
  enquiryRecipient: string; sendAcknowledgement: boolean; chatbotEnabled: boolean; aiEnabled: boolean; aiKeySet: boolean; aiModel: string; aiModels: string[];
  effective: { source: string; ready: boolean; host: string; username: string; recipient: string };
}

export default function Integrations() {
  const [d, setD] = useState<Data | null>(null);
  const [pwd, setPwd] = useState(''); const [key, setKey] = useState(''); const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<{ ok: boolean; t: string; log?: string } | null>(null);
  const [testTo, setTestTo] = useState(''); const [testing, setTesting] = useState(false);
  const load = () => api<Data>('/integrations').then(setD).catch((e) => setMsg({ ok: false, t: e.message }));
  useEffect(() => { load(); }, []);
  if (!d) return <p className="text-muted-2">{msg?.t ?? 'Loading…'}</p>;
  const set = <K extends keyof Data>(k: K, v: Data[K]) => setD({ ...d, [k]: v });
  const save = async (extra: Record<string, unknown> = {}) => {
    setBusy(true); setMsg(null);
    try {
      await api('/integrations', { method: 'PUT', json: { ...d, smtpPassword: pwd, aiApiKey: key, clearSmtpPassword: false, clearAiKey: false, ...extra } });
      setPwd(''); setKey(''); await load(); setMsg({ ok: true, t: 'Saved.' });
    } catch (e) { setMsg({ ok: false, t: (e as Error).message }); } finally { setBusy(false); }
  };
  const test = async () => {
    setTesting(true); setMsg(null);
    try { const r = await api<{ message: string }>('/integrations/test-email', { method: 'POST', json: { to: testTo } }); setMsg({ ok: true, t: r.message }); }
    catch (e) { setMsg({ ok: false, t: (e as Error).message, log: String((e as { data?: { log?: string } }).data?.log ?? '') }); } finally { setTesting(false); }
  };
  return (
    <>
      <div className="adm-head"><div><h1>Email & AI</h1><p>Where enquiries are emailed, and how the website chatbot answers.</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => save()} disabled={busy}>{busy ? <Loader2 className="spin" size={15} /> : <Save size={15} />} Save</button>
      </div>
      {msg && <div className={`alert ${msg.ok ? 'alert-success' : 'alert-danger'} d-flex gap-2`}>{msg.ok ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />} <div style={{ minWidth: 0 }}><span>{msg.t}</span>{msg.log && <pre style={{ margin: '8px 0 0', fontSize: '.75rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all', background: 'rgba(0,0,0,.05)', padding: 8, borderRadius: 6 }}>SMTP log:{'\n'}{msg.log}</pre>}</div></div>}
      <div className="row g-3">
        <div className="col-xl-7">
          <div className="adm-card mb-3">
            <h2 className="d-flex align-items-center gap-2"><Mail size={18} /> Email (Gmail SMTP)</h2>
            <div className={`alert ${d.effective.ready ? 'alert-success' : 'alert-warning'} py-2`} style={{ fontSize: '.88rem' }}>
              {d.effective.ready ? <>Email is <strong>working</strong> – using {d.effective.source === 'admin' ? 'the settings below' : 'the server configuration'} ({d.effective.username} → {d.effective.recipient}).</> : <>Email is <strong>not configured</strong> – enquiries are saved in the admin panel but no email is sent. Enter your Gmail address and App Password below.</>}
            </div>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label" htmlFor="i-user">Gmail address (SMTP username)</label><input id="i-user" className="form-control" value={d.smtpUsername} onChange={(e) => set('smtpUsername', e.target.value)} placeholder="you@gmail.com" /></div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="i-pwd">Gmail App Password {d.smtpPasswordSet && <span className="pill green ms-1">saved</span>}</label>
                <div className="input-group"><input id="i-pwd" type={show ? 'text' : 'password'} className="form-control" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder={d.smtpPasswordSet ? '•••••••• (leave empty to keep)' : '16-character app password'} autoComplete="new-password" />
                  <button type="button" className="btn btn-light-outline" onClick={() => setShow(!show)} aria-label="Show password">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
                <div className="form-text">Google Account → Security → 2-Step Verification → <strong>App passwords</strong>. Not your normal Gmail password.</div>
              </div>
              <div className="col-md-6"><label className="form-label" htmlFor="i-rcpt">Send enquiries to</label><input id="i-rcpt" className="form-control" value={d.enquiryRecipient} onChange={(e) => set('enquiryRecipient', e.target.value)} placeholder="Defaults to the Gmail address" /></div>
              <div className="col-md-6"><label className="form-label" htmlFor="i-fromname">Sender name</label><input id="i-fromname" className="form-control" value={d.smtpFromName} onChange={(e) => set('smtpFromName', e.target.value)} /></div>
              <div className="col-md-5"><label className="form-label" htmlFor="i-host">SMTP host</label><input id="i-host" className="form-control" value={d.smtpHost} onChange={(e) => set('smtpHost', e.target.value)} /></div>
              <div className="col-md-3"><label className="form-label" htmlFor="i-port">Port</label><input id="i-port" type="number" className="form-control" value={d.smtpPort} onChange={(e) => set('smtpPort', Number(e.target.value))} /></div>
              <div className="col-md-4 d-flex align-items-end"><div className="form-check form-switch mb-2"><input className="form-check-input" type="checkbox" id="i-tls" checked={d.smtpUseStartTls} onChange={(e) => set('smtpUseStartTls', e.target.checked)} /><label className="form-check-label" htmlFor="i-tls">STARTTLS (587)</label></div></div>
              <div className="col-12"><div className="form-check form-switch"><input className="form-check-input" type="checkbox" id="i-ack" checked={d.sendAcknowledgement} onChange={(e) => set('sendAcknowledgement', e.target.checked)} /><label className="form-check-label" htmlFor="i-ack">Send a confirmation email to the visitor</label></div></div>
            </div>
            <hr />
            <div className="d-flex flex-wrap gap-2 align-items-end">
              <div className="flex-grow-1"><label className="form-label" htmlFor="i-test">Send a test email to</label><input id="i-test" className="form-control" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="Leave empty = enquiry mailbox" /></div>
              <button className="btn btn-light-outline" onClick={test} disabled={testing}>{testing ? <Loader2 className="spin" size={16} /> : <Send size={16} />} Send test</button>
            </div>
            <div className="form-text">Save first, then send a test. If it fails, the message explains why (wrong app password, blocked port…).</div>
            {d.smtpPasswordSet && <button className="btn btn-link text-danger p-0 mt-2" style={{ fontSize: '.85rem' }} onClick={() => save({ clearSmtpPassword: true })}>Remove saved password</button>}
          </div>
        </div>
        <div className="col-xl-5">
          <div className="adm-card">
            <h2 className="d-flex align-items-center gap-2"><Bot size={18} /> Website chatbot</h2>
            <div className="form-check form-switch mb-3"><input className="form-check-input" type="checkbox" id="i-chat" checked={d.chatbotEnabled} onChange={(e) => set('chatbotEnabled', e.target.checked)} /><label className="form-check-label" htmlFor="i-chat">Show the chatbot on the website</label></div>
            <p className="text-muted-2" style={{ fontSize: '.88rem' }}>Without AI the bot answers from your product pages (free) and collects name + mobile as leads in <strong>Enquiries</strong>. With an Anthropic API key it writes natural answers with Claude, still based only on your website content (billed by Anthropic per use).</p>
            <div className="form-check form-switch mb-3"><input className="form-check-input" type="checkbox" id="i-ai" checked={d.aiEnabled} onChange={(e) => set('aiEnabled', e.target.checked)} /><label className="form-check-label" htmlFor="i-ai">Use AI answers (Claude)</label></div>
            <label className="form-label" htmlFor="i-key">Anthropic API key {d.aiKeySet && <span className="pill green ms-1">saved</span>}</label>
            <input id="i-key" type="password" className="form-control mb-1" value={key} onChange={(e) => setKey(e.target.value)} placeholder={d.aiKeySet ? '•••••••• (leave empty to keep)' : 'sk-ant-…'} autoComplete="new-password" />
            <div className="form-text mb-3">Create one at console.anthropic.com → API keys.</div>
            <label className="form-label" htmlFor="i-model">Model</label>
            <select id="i-model" className="form-select" value={d.aiModel} onChange={(e) => set('aiModel', e.target.value)}>
              {d.aiModels.map((m) => <option key={m} value={m}>{m === 'claude-opus-5-5' ? 'Claude Opus 5.5 (best answers)' : m === 'claude-sonnet-5-5' ? 'Claude Sonnet 5.5 (balanced)' : 'Claude Haiku 5.5 (lowest cost)'}</option>)}
            </select>
            {d.aiKeySet && <button className="btn btn-link text-danger p-0 mt-3" style={{ fontSize: '.85rem' }} onClick={() => save({ clearAiKey: true })}>Remove saved API key</button>}
          </div>
        </div>
      </div>
    </>
  );
}
