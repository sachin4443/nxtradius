export type CategoryKey = 'isp' | 'hr' | 'operations' | 'productivity' | 'commerce' | 'crm' | 'personal';

export interface Feature {
  title: string;
  text: string;
  icon: string;
}

export interface Screenshot {
  /** file name inside /media/<slug>/ without extension */
  file: string;
  caption: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Product {
  slug: string;
  name: string;
  /** Short label for menus and chips */
  shortName: string;
  tagline: string;
  category: CategoryKey;
  icon: string;
  /** Accent colour used for the product icon tile */
  accent: string;
  /** One or two sentences for product cards */
  summary: string;
  /** Four bullet points for the product card */
  highlights: string[];
  industries: string[];
  intro: string[];
  features: Feature[];
  benefits: { title: string; text: string }[];
  modules: { name: string; items: string[] }[];
  tech: string[];
  capabilities: string[];
  suitableFor: string[];
  deployment: string[];
  faqs: Faq[];
  screenshots: Screenshot[];
  /** Demo video in /media/<slug>/; null = recording slot shown instead */
  video: { file: string; poster: string; duration: string } | null;
  /** Illustrative interface preview used when no screenshots exist */
  preview?: 'payroll' | 'hr' | 'crm' | 'commerce';
  flagship?: boolean;
  /** Who buys it: B2B (businesses), B2C (consumers) or both */
  audience: ('B2B' | 'B2C')[];
  /** "How it works" steps shown on the product page */
  workflow: { title: string; text: string; icon: string }[];
  /** Background photo (in /media/photos) for the modules section */
  photo: string;
  /** Screens are designed illustrations, not captures of the running app */
  illustrative?: boolean;
  seo: { title: string; description: string; keywords: string };
}
