import { GALLERY_ITEMS, PRODUCTS, REVIEWS } from '../data/balajiData';
import type {
  EnquiryRow,
  GalleryRow,
  OrderRow,
  ProductRow,
  ReviewRow,
} from '../lib/supabase';

export function isFirestorePermissionError(err: unknown): boolean {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code?: unknown }).code || '');
    if (code === 'permission-denied' || code === 'firestore/permission-denied') {
      return true;
    }
  }
  if (err instanceof Error) {
    return /missing or insufficient permissions|permission-denied/i.test(err.message);
  }
  return false;
}

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();

export const DEMO_ENQUIRIES: EnquiryRow[] = [
  {
    id: 'demo-enq-1',
    reference_code: 'BM-48210',
    product: 'Green Long Raisins (Grade A)',
    name: 'Rajesh Sharma',
    phone: '+91 98230 41205',
    boxes: 40,
    city: 'Pune, Maharashtra',
    status: 'New',
    notes: 'Requested sample box before bulk dispatch.',
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
  },
  {
    id: 'demo-enq-2',
    reference_code: 'BM-48194',
    product: 'Golden Jumbo Raisins',
    name: 'Amit Patel',
    phone: '+91 98980 55123',
    boxes: 25,
    city: 'Ahmedabad, Gujarat',
    status: 'Quoted',
    notes: 'Shared wholesale rate card on WhatsApp.',
    created_at: hoursAgo(14),
    updated_at: hoursAgo(10),
  },
  {
    id: 'demo-enq-3',
    reference_code: 'BM-48155',
    product: 'Black Seedless Raisins',
    name: 'Suresh Nair',
    phone: '+91 94470 77890',
    boxes: 60,
    city: 'Kochi, Kerala',
    status: 'Confirmed',
    notes: '15 kg master cartons, transport via VRL.',
    created_at: hoursAgo(36),
    updated_at: hoursAgo(24),
  },
  {
    id: 'demo-enq-4',
    reference_code: 'BM-48112',
    product: 'Brown Malayar Raisins',
    name: 'Vikram Singh',
    phone: '+91 98111 22987',
    boxes: 15,
    city: 'Delhi NCR',
    status: 'Dispatched',
    notes: 'LR number shared with buyer.',
    created_at: hoursAgo(72),
    updated_at: hoursAgo(48),
  },
];

export const DEMO_PRODUCTS: ProductRow[] = PRODUCTS.map((p, idx) => ({
  id: p.id,
  category: p.category,
  name: p.name,
  badge: p.badge,
  is_highlighted_badge: Boolean(p.isHighlightedBadge),
  description: p.description,
  pack_spec: p.packSpec,
  image_url: p.imageUrl,
  image_alt: p.imageAlt,
  origin: p.origin,
  shelf_life: p.shelfLife,
  moisture: p.moisture,
  pack_options: p.packOptions,
  grade_notes: p.gradeNotes,
  stock_status: 'in_stock',
  is_visible: true,
  sort_order: idx,
}));

export const DEMO_GALLERY: GalleryRow[] = GALLERY_ITEMS.map((g, idx) => ({
  id: g.id,
  label: g.label,
  detail: g.detail,
  image_url: g.imageUrl,
  image_alt: g.imageAlt,
  sort_order: idx,
  is_visible: true,
}));

export const DEMO_REVIEWS: ReviewRow[] = REVIEWS.map((r, idx) => ({
  id: r.id,
  name: r.name,
  role: r.role,
  quote: r.quote,
  is_approved: true,
  is_visible: true,
  sort_order: idx,
}));

function readSessionList<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeSessionValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export const getDemoEnquiries = () =>
  readSessionList('balaji_demo_enquiries', DEMO_ENQUIRIES);
export const setDemoEnquiries = (rows: EnquiryRow[]) =>
  writeSessionValue('balaji_demo_enquiries', rows);

export const getDemoProducts = () =>
  readSessionList('balaji_demo_products', DEMO_PRODUCTS);
export const setDemoProducts = (rows: ProductRow[]) =>
  writeSessionValue('balaji_demo_products', rows);

export const getDemoGallery = () =>
  readSessionList('balaji_demo_gallery', DEMO_GALLERY);
export const setDemoGallery = (rows: GalleryRow[]) =>
  writeSessionValue('balaji_demo_gallery', rows);

export const getDemoReviews = () =>
  readSessionList('balaji_demo_reviews', DEMO_REVIEWS);
export const setDemoReviews = (rows: ReviewRow[]) =>
  writeSessionValue('balaji_demo_reviews', rows);

export interface DemoSettingsData {
  phones: string;
  whatsappNumber: string;
  email: string;
  address: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutP1: string;
  founderName: string;
  founderP1: string;
}

export function getDemoSettings(): DemoSettingsData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem('balaji_demo_settings');
    return raw ? (JSON.parse(raw) as DemoSettingsData) : null;
  } catch {
    return null;
  }
}

export function setDemoSettings(data: DemoSettingsData): void {
  writeSessionValue('balaji_demo_settings', data);
}

export interface ProductRateRow {
  id: string;
  product_name: string;
  grade: string;
  rate_per_kg: number;
  box_weight_kg: number;
  moq_boxes: number;
  notes: string;
  updated_at: string;
}

export interface RateHistoryRow {
  id: string;
  product_name: string;
  old_rate_per_kg: number;
  new_rate_per_kg: number;
  changed_by: string;
  changed_at: string;
}

export interface AuthorizedAdminRow {
  id: string;
  role: 'owner' | 'staff';
  full_name?: string;
  is_active: boolean;
  added_at?: string;
}

export interface DemoAdminProfileRow {
  id: string;
  uid: string;
  email: string;
  full_name: string;
  role: 'owner' | 'staff';
  is_active: boolean;
  created_at?: string;
}

export const DEMO_RATES: ProductRateRow[] = [
  {
    id: 'rate-green-long',
    product_name: 'Green Long Raisins',
    grade: 'Grade A (Export)',
    rate_per_kg: 265,
    box_weight_kg: 15,
    moq_boxes: 10,
    notes: 'Ex-Solapur warehouse, GST extra',
    updated_at: hoursAgo(6),
  },
  {
    id: 'rate-golden-jumbo',
    product_name: 'Golden Jumbo Raisins',
    grade: 'Jumbo',
    rate_per_kg: 310,
    box_weight_kg: 15,
    moq_boxes: 10,
    notes: 'Uniform golden color, 13-15% moisture',
    updated_at: hoursAgo(6),
  },
  {
    id: 'rate-black-seedless',
    product_name: 'Black Seedless Raisins',
    grade: 'Premium',
    rate_per_kg: 240,
    box_weight_kg: 15,
    moq_boxes: 15,
    notes: 'Ideal for retail packs & bakery supply',
    updated_at: hoursAgo(12),
  },
  {
    id: 'rate-brown-malayar',
    product_name: 'Brown Malayar Raisins',
    grade: 'Standard Bulk',
    rate_per_kg: 195,
    box_weight_kg: 15,
    moq_boxes: 20,
    notes: 'High-volume food manufacturing grade',
    updated_at: hoursAgo(24),
  },
];

export const DEMO_RATE_HISTORY: RateHistoryRow[] = [
  {
    id: 'hist-1',
    product_name: 'Green Long Raisins',
    old_rate_per_kg: 255,
    new_rate_per_kg: 265,
    changed_by: 'Demo Admin',
    changed_at: hoursAgo(6),
  },
  {
    id: 'hist-2',
    product_name: 'Golden Jumbo Raisins',
    old_rate_per_kg: 300,
    new_rate_per_kg: 310,
    changed_by: 'Demo Admin',
    changed_at: hoursAgo(6),
  },
];

export const DEMO_ADMIN_PROFILES: DemoAdminProfileRow[] = [
  {
    id: 'pAJvK1oyJAdMwZjoxX7ypMo84hH3',
    uid: 'pAJvK1oyJAdMwZjoxX7ypMo84hH3',
    email: 'balajimall016@gmail.com',
    full_name: 'Tukaram Survase (Owner)',
    role: 'owner',
    is_active: true,
    created_at: hoursAgo(240),
  },
  {
    id: 'demo-admin',
    uid: 'demo-admin',
    email: 'demo.admin@balajimall.com',
    full_name: 'Demo Admin',
    role: 'owner',
    is_active: true,
    created_at: hoursAgo(2),
  },
];

export const DEMO_AUTHORIZED_ADMINS: AuthorizedAdminRow[] = [
  {
    id: 'pAJvK1oyJAdMwZjoxX7ypMo84hH3',
    role: 'owner',
    full_name: 'Tukaram Survase',
    is_active: true,
    added_at: hoursAgo(240),
  },
];

export const getDemoRates = () =>
  readSessionList('balaji_demo_rates', DEMO_RATES);
export const setDemoRates = (rows: ProductRateRow[]) =>
  writeSessionValue('balaji_demo_rates', rows);

export const getDemoRateHistory = () =>
  readSessionList('balaji_demo_rate_history', DEMO_RATE_HISTORY);
export const setDemoRateHistory = (rows: RateHistoryRow[]) =>
  writeSessionValue('balaji_demo_rate_history', rows);

export const getDemoAdminProfiles = () =>
  readSessionList('balaji_demo_admin_profiles', DEMO_ADMIN_PROFILES);
export const setDemoAdminProfiles = (rows: DemoAdminProfileRow[]) =>
  writeSessionValue('balaji_demo_admin_profiles', rows);

export const getDemoAuthorizedAdmins = () =>
  readSessionList('balaji_demo_authorized_admins', DEMO_AUTHORIZED_ADMINS);
export const setDemoAuthorizedAdmins = (rows: AuthorizedAdminRow[]) =>
  writeSessionValue('balaji_demo_authorized_admins', rows);

export const DEMO_ORDERS: OrderRow[] = [
  {
    id: 'demo-ord-1',
    order_number: 'ORD-1042',
    customer_name: 'Suresh Nair (Kerala Dry Fruits)',
    phone: '+91 94470 77890',
    city: 'Kochi, Kerala',
    product: 'Black Raisins',
    pack_size: '15 kg Master Carton',
    boxes: 60,
    rate_per_kg: 240,
    total_amount: 216000,
    status: 'Confirmed',
    lr_number: '',
    notes: 'Dispatch via VRL Logistics',
    created_at: hoursAgo(10),
    updated_at: hoursAgo(6),
  },
  {
    id: 'demo-ord-2',
    order_number: 'ORD-1041',
    customer_name: 'Vikram Singh (NCR Traders)',
    phone: '+91 98111 22987',
    city: 'Delhi NCR',
    product: 'Brown Raisin',
    pack_size: '15 kg Master Carton',
    boxes: 15,
    rate_per_kg: 195,
    total_amount: 43875,
    status: 'Dispatched',
    lr_number: 'VRL-992841',
    notes: 'LR shared on WhatsApp',
    created_at: hoursAgo(32),
    updated_at: hoursAgo(18),
  },
  {
    id: 'demo-ord-3',
    order_number: 'ORD-1040',
    customer_name: 'Anjali Mehta (Gujarat Foods)',
    phone: '+91 98980 55123',
    city: 'Ahmedabad, Gujarat',
    product: 'Golden Raisins',
    pack_size: '15 kg Export Carton',
    boxes: 25,
    rate_per_kg: 310,
    total_amount: 116250,
    status: 'Delivered',
    lr_number: 'TCI-441209',
    notes: 'Delivered & settled',
    created_at: hoursAgo(96),
    updated_at: hoursAgo(40),
  },
];

export const getDemoOrders = () =>
  readSessionList('balaji_demo_orders', DEMO_ORDERS);
export const setDemoOrders = (rows: OrderRow[]) =>
  writeSessionValue('balaji_demo_orders', rows);
