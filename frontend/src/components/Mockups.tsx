/**
 * Small HTML "interface snippets" used as visuals.
 * The RADIUS snippets mirror real NXT Radius screens; the payroll / HR / CRM / commerce previews are
 * illustrative layouts built from those products' real module names (no screenshots exist yet).
 */
export function SessionsMock() {
  const rows = [
    ['rv', 'rahul.ver', 'Online · 3h 12m', 'green'],
    ['pn', 'priya.nai', 'Online · 41m', 'green'],
    ['ak', 'amit.kum', 'Expired · blocked', 'orange'],
    ['sp', 'sneha.pat', 'Static IP', 'blue'],
  ];
  return (
    <div className="mock">
      <div className="mock-head"><span>PPPoE user</span><span>Session</span></div>
      {rows.map(([av, u, s, c]) => (
        <div className="mock-row" key={u}>
          <span className="av">{av}</span>
          <span className="mono">{u}</span>
          <span className={`pill ${c} right`}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export function PlansMock() {
  const rows = [
    ['Home 100 Mbps', '100 / 50 Mbps · 30 days', '₹699'],
    ['Home 200 Mbps', '200 / 100 Mbps · 30 days', '₹999'],
    ['Business 1 Gbps', '1 / 1 Gbps · 30 days', '₹4,999'],
  ];
  return (
    <div className="mock">
      <div className="mock-head"><span>Package</span><span>Speed · validity · price</span></div>
      {rows.map(([n, s, p]) => (
        <div className="mock-row" key={n}>
          <span className="fw-bold">{n}</span>
          <span className="right text-muted-2" style={{ fontSize: '.76rem' }}>{s}</span>
          <span className="fw-bold">{p}</span>
        </div>
      ))}
    </div>
  );
}

export function ResellerMock() {
  const rows: [string, string, string, number][] = [
    ['L0', 'Main Office', '₹48,250', 0],
    ['L1', 'Sector 21 Node', '₹32,600', 1],
    ['L1', 'Karol Bagh LCO', '₹41,900', 1],
    ['L2', 'Dwarka Fiber Point', '₹25,500', 2],
  ];
  return (
    <div className="mock">
      <div className="mock-head"><span>Site / reseller</span><span>Wallet</span></div>
      {rows.map(([l, n, w, d]) => (
        <div className="mock-row" key={n} style={{ paddingLeft: 14 + d * 14 }}>
          <span className="pill gray">{l}</span>
          <span>{n}</span>
          <span className="pill green right">{w}</span>
        </div>
      ))}
    </div>
  );
}

export function TrafficMock() {
  const h = [30, 42, 38, 50, 46, 58, 54, 66, 60, 72, 68, 84, 80, 92];
  return (
    <div className="mock">
      <div className="d-flex justify-content-between align-items-center px-3 pt-3 pb-2">
        <span><strong style={{ fontFamily: 'Sora', fontSize: '1.15rem' }}>2,210</strong> <span className="text-muted-2" style={{ fontSize: '.75rem' }}>online on CCR-Core</span></span>
        <span className="d-flex align-items-center gap-2" style={{ fontSize: '.75rem', fontWeight: 700, color: '#15803d' }}><span className="dot-live" /> Live</span>
      </div>
      <div className="bars" aria-hidden="true">
        {h.map((v, i) => <i key={i} className={i > 10 ? 'hi' : ''} style={{ height: `${v}%` }} />)}
      </div>
    </div>
  );
}

function Shell({ title, children, compact }: { title: string; children: React.ReactNode; compact?: boolean }) {
  return (
    <div className="browser" style={{ position: 'relative' }}>
      <div className="browser-bar" aria-hidden="true"><i /> <i /> <i /> <span className="url">{title}</span></div>
      <div style={{ padding: compact ? 14 : 20, background: '#f7f9fd', minHeight: compact ? 0 : 320 }}>{children}</div>
      {!compact && <span className="pill gray preview-badge" style={{ top: 44 }}>Illustrative preview</span>}
    </div>
  );
}

function Kpis({ items }: { items: [string, string, string][] }) {
  return (
    <div className="d-grid gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map(([l, v, c]) => (
        <div key={l} className="mock" style={{ padding: '10px 12px' }}>
          <div style={{ fontSize: '.66rem', color: 'var(--faint)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em' }}>{l}</div>
          <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: '1.05rem', color: c }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export function PreviewMock({ kind, compact }: { kind: 'payroll' | 'hr' | 'crm' | 'commerce'; compact?: boolean }) {
  if (kind === 'payroll') {
    const rows = [['Basic', '₹32,000'], ['HRA', '₹12,800'], ['Special allowance', '₹9,200'], ['PF (employee)', '− ₹1,800'], ['ESIC', '− ₹0'], ['Professional Tax', '− ₹200'], ['TDS', '− ₹1,450']];
    return (
      <Shell title="NXT Payroll · Payroll run" compact={compact}>
        <Kpis items={[['Employees', '128', '#0a1633'], ['Gross', '₹48.6L', '#059669'], ['Statutory', '₹4.1L', '#c2510c']]} />
        <div className="mock mt-2">
          <div className="mock-head"><span>Payslip · Nov 2026</span><span>Amount</span></div>
          {rows.slice(0, compact ? 4 : 7).map(([k, v]) => (
            <div className="mock-row" key={k}><span>{k}</span><span className={`right fw-bold ${v.startsWith('−') ? 'text-danger' : ''}`}>{v}</span></div>
          ))}
        </div>
      </Shell>
    );
  }
  if (kind === 'hr') {
    const tabs = ['Basic', 'Job', 'Address', 'Family', 'Education', 'Experience', 'Bank', 'PF / ESI', 'Documents'];
    return (
      <Shell title="NXT HR · Employee master" compact={compact}>
        <div className="d-flex flex-wrap gap-1 mb-2">
          {tabs.slice(0, compact ? 6 : 9).map((t, i) => <span key={t} className={`pill ${i === 0 ? 'violet' : 'gray'}`}>{t}</span>)}
        </div>
        <div className="mock">
          {[['Employee code', 'EMP-0142'], ['Department', 'Network Operations'], ['Designation', 'Senior Engineer'], ['Branch', 'Delhi HQ'], ['Shift', 'General (9:30–6:30)']].slice(0, compact ? 3 : 5).map(([k, v]) => (
            <div className="mock-row" key={k}><span className="text-muted-2" style={{ width: 120 }}>{k}</span><span className="fw-bold">{v}</span></div>
          ))}
        </div>
      </Shell>
    );
  }
  if (kind === 'commerce') {
    const items: [string, string, string][] = [['Wireless Earbuds Pro', 'Urban Gadgets', '₹1,999'], ['Organic Forest Honey', 'Green Valley', '₹349'], ['Handloom Silk Saree', 'Weavers Co-op', '₹4,499']];
    return (
      <Shell title="NXT Commerce · Marketplace" compact={compact}>
        <Kpis items={[['Vendors', '42', '#0a1633'], ['Orders today', '186', '#c026d3'], ['GMV (month)', '₹18.4L', '#059669']]} />
        <div className="mock mt-2">
          <div className="mock-head"><span>Product · vendor</span><span>Price</span></div>
          {items.slice(0, compact ? 2 : 3).map(([n, v, p]) => (
            <div className="mock-row" key={n}><span className="av">{n[0]}</span><span><strong className="d-block" style={{ fontSize: '.8rem' }}>{n}</strong><span className="text-muted-2" style={{ fontSize: '.72rem' }}>{v} · KYC verified</span></span><span className="right fw-bold">{p}</span></div>
          ))}
        </div>
        {!compact && (
          <div className="d-flex flex-wrap gap-1 mt-2">
            {['Razorpay checkout', 'COD workflow', 'QR event passes', 'Vendor approval'].map((t) => <span key={t} className="pill violet">{t}</span>)}
          </div>
        )}
      </Shell>
    );
  }
  const stages = ['Lead', 'Feasibility', 'CPAC', 'Approval', 'PO', 'Delivery', 'RA accepted', 'Billing'];
  return (
    <Shell title="NXT ISP CRM · Opportunity pipeline" compact={compact}>
      <div className="d-flex flex-wrap gap-1 mb-2">
        {stages.map((s, i) => <span key={s} className={`pill ${i < 5 ? 'blue' : 'gray'}`}>{i + 1}. {s}</span>)}
      </div>
      <div className="mock">
        <div className="mock-head"><span>Opportunity</span><span>Stage</span></div>
        {[['ILL 100 Mbps · Corporate park', 'PO issued', 'blue'], ['ILL 50 Mbps · Hospital', 'Feasibility', 'orange'], ['Upgrade 200 → 500 Mbps', 'Change request', 'violet']].slice(0, compact ? 2 : 3).map(([n, s, c]) => (
          <div className="mock-row" key={n}><span>{n}</span><span className={`pill ${c} right`}>{s}</span></div>
        ))}
      </div>
    </Shell>
  );
}

/** Animated log terminal: syslog / RADIUS auth / NAT / audit lines scrolling in. */
export function LogsMock() {
  const lines = [
    ['SYSLOG', '#22d3ee', 'CCR-Core  nat: srcnat 100.64.12.9:51022 -> 103.21.58.9:51022'],
    ['AUTH', '#4ade80', 'Access-Accept  rahul.ver  NAS=CCR-Core  plan=Home 100'],
    ['AUTH', '#f87171', 'Access-Reject  amit.kum  reason=expired'],
    ['ACCT', '#a78bfa', 'Interim-Update  priya.nai  in=2.4 GB out=310 MB'],
    ['SYSLOG', '#22d3ee', 'ASR1001-X  %PPP-5-UP  Virtual-Access2.14 up'],
    ['AUDIT', '#fbbf24', 'admin  changed plan  sneha.pat  Home 100 -> Home 200'],
    ['COA', '#60a5fa', 'CoA-ACK  sneha.pat  rate 200M/100M applied'],
  ];
  return (
    <div className="logs-mock" aria-label="Example log stream">
      <div className="logs-bar"><i /><i /><i /><span>syslog · auth · accounting</span></div>
      <div className="logs-body">
        {[...lines, ...lines].map(([t, c, x], i) => (
          <div key={i} className="log-line"><b style={{ color: c }}>{t}</b> <span>{x}</span></div>
        ))}
      </div>
    </div>
  );
}

export function PortalMock() {
  return (
    <div className="mock" style={{ padding: 14 }}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--faint)', textTransform: 'uppercase', letterSpacing: '.08em' }}>My internet account</span>
        <span className="pill green">Active</span>
      </div>
      <div className="fw-bold" style={{ fontFamily: 'var(--font-head)' }}>Home 100 Mbps</div>
      <div className="text-muted-2" style={{ fontSize: '.78rem' }}>Expires in 6 days · 31.4 GB used this month</div>
      <div className="mt-2" style={{ height: 8, background: 'var(--soft)', borderRadius: 6, overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: '78%', background: 'var(--grad)' }} /></div>
      <div className="d-flex gap-2 mt-3">
        <span className="pill blue">UPI</span><span className="pill blue">Card</span><span className="pill blue">Net banking</span>
        <span className="pill orange ms-auto">Recharge ₹699</span>
      </div>
    </div>
  );
}
