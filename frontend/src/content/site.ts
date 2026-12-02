/** Company-wide settings. Change the domain, email or text here. */
export const site = {
  name: 'NXT RADIUS',
  legalName: 'NXT RADIUS – Network eXcellence & Technology',
  tagline: 'Network eXcellence & Technology',
  url: 'https://nxtradius.com',
  /** Public enquiry email shown on the website (enquiries are delivered by the server, never from the browser). */
  email: 'ssharma7650@gmail.com',
  country: 'India',
  description:
    'NXT RADIUS builds ready-to-deploy business software: ISP billing & RADIUS, WiFi hotspot, ISP sales CRM, payroll & HRMS, inventory ERP, task management, e-commerce and custom software development.',
  logo: '/brand/logo.webp',
  logoPng: '/brand/logo.png',
  mark: '/brand/mark-512.png',
};

export const enquiryTypes = [
  'Request a Demo',
  'Pricing Enquiry',
  'Purchase Enquiry',
  'Customization',
  'Technical Support',
  'General Enquiry',
] as const;

export const solutions = [
  {
    slug: 'internet-service-providers',
    title: 'Internet Service Providers',
    icon: 'RadioTower',
    text: 'Authenticate every PPPoE login, bill every subscriber and give resellers their own wallets – while your sales team closes enterprise links in a dedicated CRM.',
    challenges: ['Manual router configuration', 'Expired users still browsing', 'Reseller credit and collections', 'No single view of online users'],
    products: ['nxt-radius', 'reisnet-isp-crm', 'nxt-hotspot'],
  },
  {
    slug: 'telecom-networking',
    title: 'Telecom & Networking',
    icon: 'Network',
    text: 'RADIUS AAA, CoA and SNMP monitoring for MikroTik and Cisco networks, plus a delivery workflow for feasibility, installation and acceptance testing.',
    challenges: ['Mixed MikroTik and Cisco estates', 'Speed changes need router logins', 'Delivery and acceptance tracking', 'Compliance logs'],
    products: ['nxt-radius', 'reisnet-isp-crm', 'nxt-hotspot'],
  },
  {
    slug: 'hospitality-public-wifi',
    title: 'Hotels, Campuses & Public WiFi',
    icon: 'Wifi',
    text: 'Branded captive portals with OTP, room and voucher login, data quotas and session logs for every venue you operate.',
    challenges: ['Shared WiFi passwords', 'Guests overusing bandwidth', 'Many venues to manage', 'Session records for compliance'],
    products: ['nxt-hotspot'],
  },
  {
    slug: 'retail-distribution',
    title: 'Retail & Distribution',
    icon: 'Boxes',
    text: 'Purchase, multi-warehouse stock, POS billing, batches and expiry, with Tally integration so accounts always match the warehouse.',
    challenges: ['Stock mismatch between godowns', 'Expired or dead stock', 'Double entry in Tally', 'Slow billing counters'],
    products: ['inventory-erp', 'ecommerce-suite'],
  },
  {
    slug: 'small-medium-businesses',
    title: 'Small & Medium Businesses',
    icon: 'Briefcase',
    text: 'Affordable, ready software for the core of a growing business – people, payroll, stock and daily work – that can be customised as you grow.',
    challenges: ['Excel sheets everywhere', 'Payroll and compliance effort', 'No visibility of team work', 'Software that does not fit'],
    products: ['nxt-payroll', 'inventory-erp', 'task-management', 'nexhr'],
  },
  {
    slug: 'corporate-organizations',
    title: 'Corporate Organizations',
    icon: 'Building2',
    text: 'Role-based, audited systems for HR, payroll, assets and task performance across branches and departments.',
    challenges: ['Multi-branch data control', 'Audit requirements', 'Asset tracking', 'Department performance'],
    products: ['nxt-payroll', 'nexhr', 'task-management', 'inventory-erp'],
  },
  {
    slug: 'hr-administration',
    title: 'HR & Administration',
    icon: 'IdCard',
    text: 'A complete employee master, attendance and leave, payroll with PF/ESIC/PT/TDS and a self-service portal for employees.',
    challenges: ['Incomplete employee records', 'Manual attendance', 'Statutory reports', 'Payslip and leave queries'],
    products: ['nexhr', 'nxt-payroll', 'task-management'],
  },
  {
    slug: 'ecommerce-businesses',
    title: 'E-commerce Businesses',
    icon: 'Store',
    text: 'Launch a multi-vendor marketplace with KYC, payments and invoices, backed by inventory that knows exactly what is in stock.',
    challenges: ['Vendor onboarding and trust', 'Payments and returns', 'Stock across channels', 'Mobile shoppers'],
    products: ['ecommerce-suite', 'inventory-erp'],
  },
];

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];
