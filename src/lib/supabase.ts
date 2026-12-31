import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Language, PolicyContent, PolicyKey, ProductCategory } from '../data/balajiData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Quoted'
  | 'Confirmed'
  | 'Dispatched'
  | 'Lost';

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Quoted',
  'Confirmed',
  'Dispatched',
  'Lost',
];

export interface EnquiryRow {
  id: string;
  reference_code: string;
  product: string;
  name: string;
  phone: string;
  boxes: number;
  city: string;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  product: string;
  pack_size: string;
  boxes: number;
  rate_per_kg: number;
  total_amount: number;
  status: OrderStatus;
  lr_number: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductRow {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  name: Record<Language, string>;
  badge: Record<Language, string>;
  is_highlighted_badge: boolean;
  description: Record<Language, string>;
  pack_spec: Record<Language, string>;
  image_url: string;
  image_alt: string;
  origin: string;
  shelf_life: string;
  moisture: string;
  pack_options: string[];
  grade_notes: string;
  price_per_kg?: number;
  video_url?: string;
  stock_status: StockStatus;
  is_visible: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryRow {
  id: string;
  label: Record<Language, string>;
  detail: Record<Language, string>;
  image_url: string;
  image_alt: string;
  sort_order: number;
  is_visible: boolean;
}

export interface ReviewRow {
  id: string;
  name: string;
  role: string;
  quote: string;
  is_approved: boolean;
  is_visible: boolean;
  sort_order: number;
  created_at?: string;
}

export interface ContactSettings {
  phones: string[];
  whatsappNumber: string;
  email: string;
  address: string;
  cities: string[];
}

export interface HeroSettings {
  slides: Record<Language, { badge: string; title: string; subtitle: string }[]>;
}

export interface AboutSettings {
  badge: Record<Language, string>;
  title: Record<Language, string>;
  p1: Record<Language, string>;
  p2: Record<Language, string>;
  yearsCount: Record<Language, string>;
  yearsLabel: Record<Language, string>;
  warehouseTitle: Record<Language, string>;
  warehouseSubtitle: Record<Language, string>;
  warehouseImageUrl: string;
}

export interface FounderSettings {
  name: string;
  badge: Record<Language, string>;
  trustedSeal: Record<Language, string>;
  p1: Record<Language, string>;
  p2: Record<Language, string>;
  imageUrl: string;
}

export type PoliciesSettings = Record<PolicyKey, PolicyContent>;
