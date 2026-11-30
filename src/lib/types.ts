export type Language = "uz" | "ru" | "en";

export type MetalType =
  | "925_sterling_silver"
  | "gold_tone_925_silver"
  | "gold_plated_925_silver";

export type DeliveryMethod =
  | "samarkand_courier"
  | "samarkand_pickup"
  | "regional_delivery";

export type PaymentMethod = "naqd" | "click" | "payme";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "processing"
  | "shipping"
  | "delivered"
  | "cancelled";

export interface Category {
  id: string;
  slug: string;
  name_uz: string;
  name_ru: string;
  name_en: string | null;
  sort_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  storage_path: string | null;
  alt_uz: string | null;
  alt_ru: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  category_id: string | null;
  name_uz: string;
  name_ru: string;
  name_en: string | null;
  description_uz: string;
  description_ru: string;
  description_en: string | null;
  price_uzs: number;
  original_price_uzs: number | null;
  metal_type: MetalType;
  weight_grams: number | null;
  available_sizes: string[];
  stock_quantity: number;
  is_available: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  badges: string[];
  hallmark_info: string | null;
  care_instructions_uz: string | null;
  care_instructions_ru: string | null;
  exchange_eligible: boolean;
  popularity_score: number;
  created_at: string;
  images: ProductImage[];
}

export interface DeliveryFees {
  samarkand_courier: number | null;
  samarkand_pickup: number | null;
  regional_delivery: number | null;
}

export interface DeliveryDescriptions {
  samarkand_courier: string;
  samarkand_pickup: string;
  regional_delivery: string;
}

export interface PaymentOptions {
  naqd: boolean;
  click: boolean;
  payme: boolean;
}

export interface TrilingualText {
  uz: string;
  ru: string;
  en: string;
}

export interface FaqItem {
  id: string;
  q: TrilingualText;
  a: TrilingualText;
}

export interface SiteTheme {
  obsidian: string;
  charcoal: string;
  ivory: string;
  gold: string;
  cardBg?: string;
  textPrimary?: string;
  textSecondary?: string;
  borderColor?: string;
  buttonBg?: string;
  buttonText?: string;
  buttonHover?: string;
  headingFont?: string;
  bodyFont?: string;
  headingScale?: "compact" | "standard" | "grand";
  bodySize?: "14px" | "15px" | "16px" | "17px";
  headingWeight?: "400" | "500" | "600" | "700";
  borderRadius?: "0px" | "4px" | "8px" | "14px";
  cardShadow?: "none" | "subtle" | "elevated";
  sectionSpacing?: "compact" | "standard" | "generous";
  containerWidth?: "1140px" | "1280px" | "1440px";
  letterSpacing?: "tight" | "normal" | "wide";
  animationsEnabled?: boolean;
}

export interface SavedThemePreset {
  id: string;
  name: string;
  mode: "luxury" | "dark" | "light" | "custom";
  theme: Required<SiteTheme>;
}

export type HomeSectionId =
  | "hero"
  | "collections"
  | "new_arrivals"
  | "editorial"
  | "best_sellers"
  | "product_grid"
  | "brand_story"
  | "why_choose"
  | "authenticity_care"
  | "testimonials"
  | "instagram"
  | "newsletter"
  | "faq"
  | "location_contact"
  | "custom_banner"
  | "jewelry_rail"
  | "reviews_globe";

export interface SectionStyleConfig {
  backgroundColor?: string;
  textColor?: string;
  alignment?: "left" | "center" | "right";
  paddingY?: "compact" | "standard" | "generous";
  overlayOpacity?: number;
  height?: "compact" | "standard" | "tall";
  imageUrl?: string;
  mobileImageUrl?: string;
  cameraVideoUrl?: string;
  customClass?: string;
  productLimit?: number;
  gridColumns?: 2 | 3 | 4;
  categorySlug?: string;
  sortBy?: "newest" | "price_asc" | "price_desc" | "popular";
  title?: Partial<TrilingualText>;
  subtitle?: Partial<TrilingualText>;
  body?: Partial<TrilingualText>;
  ctaLabel?: Partial<TrilingualText>;
  ctaHref?: string;
  /** Silver rail videos (jewelry_rail). */
  videos?: { url: string; poster?: string; name?: Partial<TrilingualText> }[] | undefined;
  /** Cards (why_choose). */
  cards?: { title?: Partial<TrilingualText>; body?: Partial<TrilingualText> }[] | undefined;
  /** Customer counter (reviews_globe). */
  loveCount?: number | undefined;
}

export interface HomeSectionConfig {
  instanceId?: string;
  id: HomeSectionId;
  visible: boolean;
  label?: string;
  settings?: SectionStyleConfig;
}

export interface BuilderCodeOverrides {
  globalCss: string;
  responsiveCss: string;
  animationsCss: string;
  headerConfig?: {
    logoUrl?: string;
    logoHeightPx?: number;
    sticky?: boolean;
    bgColor?: string;
    textColor?: string;
    showAnnouncement?: boolean;
  };
  footerConfig?: {
    bgColor?: string;
    textColor?: string;
    copyrightText?: string;
  };
}

export interface PaymentDetails {
  card_number: string;
  card_holder: string;
  card_label: string;
  click_link: string;
  click_transfer_code: string;
  payme_link: string;
  payme_note: string;
  currency_display: string;
}

export interface SiteContent {
  theme: Required<SiteTheme>;
  images: {
    heroUrl: string;
    editorialUrl: string;
  };
  captions: {
    announcement: TrilingualText;
    heroEyebrow: TrilingualText;
    heroHeadline: TrilingualText;
    heroSubheadline: TrilingualText;
    heroCta: TrilingualText;
    heroCtaHref: string;
    editorialTitle: TrilingualText;
    editorialBody: TrilingualText;
    navHome: TrilingualText;
    navCatalog: TrilingualText;
    navWishlist: TrilingualText;
    collectionsTitle: TrilingualText;
    newArrivalsTitle: TrilingualText;
    bestSellersTitle: TrilingualText;
    aboutTitle: TrilingualText;
    aboutBody: TrilingualText;
    careTitle: TrilingualText;
    careBody: TrilingualText;
    deliveryInfo: TrilingualText;
    returnPolicy: TrilingualText;
    footerTagline: TrilingualText;
    footerHeadline: TrilingualText;
    footerAccent: TrilingualText;
    footerCta: TrilingualText;
  };
  sections: HomeSectionConfig[];
  codeOverrides?: BuilderCodeOverrides;
  contacts: {
    ownerName: string;
    phonePrimary: string;
    phoneSecondary: string;
    telegramChannelUrl: string;
    telegramOwnerUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
    whatsappUrl: string;
    facebookUrl: string;
    taplinkUrl: string;
    yandexMapsUrl: string;
    yandexTaxiUrl: string;
    addressLabel: TrilingualText;
  };
  faqs: FaqItem[];
}

export interface StorePageRecord {
  id: string;
  slug: string;
  title_uz: string;
  title_ru: string;
  title_en: string;
  meta_description: string;
  sections: HomeSectionConfig[];
  draft_sections: HomeSectionConfig[] | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoreMediaRecord {
  id: string;
  name: string;
  folder: string;
  storage_path: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  uploaded_by_email: string | null;
  created_at: string;
}

export interface SectionTemplateRecord {
  id: string;
  name: string;
  section_type: HomeSectionId;
  config: HomeSectionConfig;
  created_by_email: string | null;
  created_at: string;
}

export interface StoreSettings {
  id: number;
  brand_name: string;
  phone: string;
  instagram_handle: string;
  instagram_url: string;
  telegram_contact: string;
  city: string;
  delivery_fees: DeliveryFees;
  delivery_descriptions_uz: DeliveryDescriptions;
  delivery_descriptions_ru: DeliveryDescriptions;
  payment_options: PaymentOptions;
  default_language: Language;
  exchange_policy_uz: string;
  exchange_policy_ru: string;
  site_content: SiteContent;
  draft_site_content?: SiteContent | null;
  saved_themes?: SavedThemePreset[];
  payment_details?: PaymentDetails;
  published_version?: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name_uz: string;
  name_ru: string;
  name_en?: string | null;
  price_uzs: number;
  image: string;
  size: string | null;
  quantity: number;
  maxStock: number;
}

export interface AppliedPromo {
  code: string;
  discount_uzs: number;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_uz: string;
  product_name_ru: string;
  product_image: string | null;
  selected_size: string | null;
  unit_price_uzs: number;
  quantity: number;
  line_total_uzs: number;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_phone: string;
  telegram_username: string | null;
  delivery_region: string;
  delivery_method: DeliveryMethod;
  delivery_address: string;
  delivery_fee_uzs: number;
  instructions: string | null;
  payment_method: PaymentMethod;
  payment_status: string;
  payment_receipt_path?: string | null;
  payment_reviewed_by?: string | null;
  payment_reviewed_at?: string | null;
  payment_rejection_reason?: string | null;
  estimated_delivery_at?: string | null;
  updated_at?: string;
  promo_code: string | null;
  subtotal_uzs: number;
  discount_uzs: number;
  total_uzs: number;
  status: OrderStatus;
  source: "web" | "telegram_mini_app";
  telegram_notified: boolean;
  created_at: string;
  items: OrderItemRecord[];
}

export type StaffRoleLevel = "owner" | "admin" | "developer";

export interface StaffPermissions {
  products: boolean;
  orders: boolean;
  customers: boolean;
  payments: boolean;
  promotions: boolean;
  design: boolean;
  content: boolean;
  settings: boolean;
  staff: boolean;
  logs: boolean;
  developer_tools: boolean;
}

export interface AdminMemberRecord {
  user_id: string;
  email: string;
  role_level: StaffRoleLevel;
  permissions: StaffPermissions;
  created_at: string;
}

export interface ActivityLogRecord {
  id: string;
  actor_email: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: string;
  created_at: string;
}

export interface SiteVersionRecord {
  id: string;
  version_number: number;
  label: string;
  site_content: SiteContent;
  published_by_email: string | null;
  created_at: string;
}

export interface CustomerSummary {
  phone: string;
  full_name: string;
  telegram_username: string | null;
  order_count: number;
  total_spent_uzs: number;
  last_order_at: string;
}

export interface PromotionRecord {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_uzs: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}