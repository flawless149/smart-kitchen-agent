export interface SiteGeneralInfo {
  siteName: string;
  brandSub: string;
  authorName: string;
  mentorOrg: string;
  contactPhone: string;
  contactEmail: string;
  companyName: string;
  address: string;
  copyright: string;
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  darkBg: string;
  cardBg: string;
  fontFamily: string;
  borderRadius: string;
  enableAnimations: boolean;
  headerSticky: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  target: string;
  visible: boolean;
  order: number;
}

export interface HeroSectionData {
  badge: string;
  titleMain: string;
  titleHighlight: string;
  subtitle: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  title?: string;
  stats: Array<{ label: string; value: string; desc: string }>;
}

export interface ProblemItem {
  title: string;
  desc: string;
  icon: string;
}

export interface OverviewSectionData {
  projectName: string;
  author: string;
  oneLineSummary: string;
  devTool: string;
  problems: ProblemItem[];
}

export interface FeatureCard {
  num: string;
  title: string;
  desc: string;
  features: string[];
  badge: string;
}

export interface FeaturesSectionData {
  cards: FeatureCard[];
}

export interface AgentStep {
  step: string;
  role: string;
  target: string;
  mechanism: string;
  tags: string[];
}

export interface PipelineSectionData {
  heading: string;
  subheading: string;
  agents: AgentStep[];
}

export interface PersonaItem {
  title: string;
  tag: string;
  desc: string;
  quote: string;
}

export interface BusinessModelItem {
  title: string;
  desc: string;
  icon: string;
}

export interface PersonaSectionData {
  personas: PersonaItem[];
  businessModel: BusinessModelItem[];
}

export interface MetricItem {
  name: string;
  target: string;
  note: string;
}

export interface SafetyItem {
  title: string;
  desc: string;
}

export interface EvalSectionData {
  metrics: MetricItem[];
  safety: SafetyItem[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqSectionData {
  items: FaqItem[];
}

export interface CMSContentsMap {
  general_info: SiteGeneralInfo;
  theme_settings: ThemeSettings;
  navigation_menu: { items: NavItem[] };
  hero_section: HeroSectionData;
  overview_section: OverviewSectionData;
  features_section: FeaturesSectionData;
  pipeline_section: PipelineSectionData;
  persona_section: PersonaSectionData;
  eval_section: EvalSectionData;
  faq_section: FaqSectionData;
}

export interface CmsContent {
  generalInfo: SiteGeneralInfo;
  theme: ThemeSettings;
  menus: NavItem[];
  hero: HeroSectionData;
  overview: OverviewSectionData;
  features: FeaturesSectionData;
  pipeline: PipelineSectionData;
  persona: PersonaSectionData;
  evaluation: EvalSectionData;
  faq: FaqSectionData;
  [key: string]: any;
}

export interface CmsRevision {
  id: number;
  version: number;
  content_snapshot: string;
  memo: string;
  created_by: string;
  created_at: string;
}

export interface FridgeItem {
  id: number;
  name: string;
  category: string;
  quantity: string;
  expiry_date: string;
  storage_type: string;
  created_at: string;
}

export interface User {
  id: number;
  username: string;
  name: string;
  role: 'superadmin' | 'admin' | 'editor';
}
