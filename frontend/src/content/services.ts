/** Services offered besides the ready products. Photos live in /public/media/photos/. */
export interface Service {
  slug: string;
  title: string;
  icon: string;
  photo: string;
  color: string;
  short: string;
  points: string[];
}

export const services: Service[] = [
  {
    slug: 'custom-software',
    title: 'Custom Software Development',
    icon: 'Code2',
    photo: 'code-laptop',
    color: '#1f5eff',
    short: 'Software built around your exact process – from internal tools to complete business platforms.',
    points: ['Requirement study & architecture', 'Web portals and admin panels', 'Role-based access & audit trails', 'Source code handover options'],
  },
  {
    slug: 'erp-development',
    title: 'ERP Development',
    icon: 'Boxes',
    photo: 'warehouse',
    color: '#ea580c',
    short: 'ERP for purchase, inventory, sales, accounts hand-off, HR and approvals – tailored to how you operate.',
    points: ['Purchase, stock & sales modules', 'Multi-branch & multi-warehouse', 'Tally & accounting integration', 'Approval workflows & reports'],
  },
  {
    slug: 'isp-network-solutions',
    title: 'ISP & Network Solutions',
    icon: 'RadioTower',
    photo: 'network-cables',
    color: '#0891b2',
    short: 'RADIUS, PPPoE, hotspot and NAS automation for MikroTik and Cisco networks.',
    points: ['RADIUS AAA & billing', 'MikroTik & Cisco configuration', 'Captive portals & vouchers', 'Monitoring and compliance logs'],
  },
  {
    slug: 'web-development',
    title: 'Web Development',
    icon: 'Globe2',
    photo: 'code-screen',
    color: '#4f46e5',
    short: 'Fast, SEO-friendly company websites, portals and web applications that convert visitors.',
    points: ['Corporate & product websites', 'Customer & partner portals', 'SEO, speed and accessibility', 'CMS & admin panels'],
  },
  {
    slug: 'mobile-apps',
    title: 'Mobile App Development',
    icon: 'Smartphone',
    photo: 'mobile-apps',
    color: '#db2777',
    short: 'Android, iOS and installable web apps (PWA) connected to your business systems.',
    points: ['Android & iOS apps', 'Progressive Web Apps', 'Push notifications & OTP login', 'Offline-ready experiences'],
  },
  {
    slug: 'ui-ux-design',
    title: 'UI / UX Design',
    icon: 'PenTool',
    photo: 'ui-design',
    color: '#7c3aed',
    short: 'Clean, modern interfaces that your users understand from the first click.',
    points: ['Wireframes & prototypes', 'Design systems', 'Dashboard & data-heavy UI', 'Usability reviews'],
  },
  {
    slug: 'business-automation',
    title: 'Business Automation & Integrations',
    icon: 'Workflow',
    photo: 'analytics',
    color: '#059669',
    short: 'Replace manual Excel work with automated workflows, reminders and integrations.',
    points: ['Payment gateways (Razorpay etc.)', 'SMS, email & WhatsApp alerts', 'Excel import / export automation', 'REST API integrations'],
  },
  {
    slug: 'cloud-devops',
    title: 'Cloud, Hosting & Deployment',
    icon: 'Cloud',
    photo: 'server-rack',
    color: '#0ea5e9',
    short: 'Deployment on Windows/IIS, Linux or cloud VMs with backups, SSL and monitoring.',
    points: ['IIS / Linux / cloud deployment', 'SSL, backups & security hardening', 'Database setup & tuning', 'Uptime monitoring'],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing & SEO',
    icon: 'Megaphone',
    photo: 'planning',
    color: '#f59e0b',
    short: 'Get found on Google and turn traffic into enquiries with SEO and campaign landing pages.',
    points: ['Technical & on-page SEO', 'Landing pages for campaigns', 'Google Business & analytics', 'Content for product pages'],
  },
  {
    slug: 'support-maintenance',
    title: 'Support & Maintenance',
    icon: 'LifeBuoy',
    photo: 'team-table',
    color: '#64748b',
    short: 'Ongoing updates, fixes, improvements and training after go-live.',
    points: ['Annual maintenance (AMC)', 'Bug fixes & enhancements', 'User training', 'Priority support'],
  },
];

export const process = [
  { icon: 'Search', title: 'Discover', text: 'Requirements, users, reports and goals gathered in a short workshop.' },
  { icon: 'PenTool', title: 'UI / UX design', text: 'Wireframes and clickable screens agreed before development.' },
  { icon: 'Layers', title: 'Prototype', text: 'A working prototype to validate the flow with your team.' },
  { icon: 'Code2', title: 'Development', text: 'Weekly builds with API integrations on a staging link.' },
  { icon: 'ShieldCheck', title: 'Quality assurance', text: 'Automated and manual testing, security checks, UAT.' },
  { icon: 'Rocket', title: 'Deployment', text: 'Go-live on your server or cloud with data migration.' },
  { icon: 'LifeBuoy', title: 'Support', text: 'Training, monitoring, maintenance and new features.' },
];
