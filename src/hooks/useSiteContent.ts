import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import {
  CITIES,
  GALLERY_ITEMS,
  GalleryItem,
  IMAGES,
  PRODUCTS,
  ProductItem,
  REVIEWS,
  ReviewItem,
  UI_COPY,
} from '../data/balajiData';
import { db, isFirebaseConfigured } from '../lib/firebase';

export interface SiteGeneralSettings {
  phones: string[];
  whatsappNumber: string;
  email: string;
  address: string;
  cities: string[];
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutP1: string;
  founderName: string;
  founderBadge: string;
  trustedSeal: string;
  founderP1: string;
  founderP2: string;
  founderImageUrl: string;
}

export const DEFAULT_SITE_SETTINGS: SiteGeneralSettings = {
  phones: ['+91 84463 10771', '+91 84463 09771', '+91 96073 10771'],
  whatsappNumber: '918446310771',
  email: 'balajimall016@gmail.com',
  address: 'Om Garjana Chowk, Saiful, Solapur, Maharashtra 413004',
  cities: CITIES,
  heroTitle: UI_COPY.en.heroSlides[0].title,
  heroSubtitle: UI_COPY.en.heroSlides[0].subtitle,
  aboutTitle: UI_COPY.en.aboutTitle,
  aboutP1: UI_COPY.en.aboutP1,
  founderName: 'Tukaram Survase',
  founderBadge: UI_COPY.en.founderBadge,
  trustedSeal: UI_COPY.en.trustedSeal,
  founderP1: UI_COPY.en.founderP1,
  founderP2: UI_COPY.en.founderP2,
  founderImageUrl: IMAGES.founder,
};

export interface LiveSiteContent {
  products: ProductItem[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  settings: SiteGeneralSettings;
  loadedFromDb: boolean;
}

function mapProductDoc(id: string, d: Record<string, unknown>): ProductItem {
  return {
    id,
    category: (d.category as ProductItem['category']) || 'green-golden',
    name: d.name as ProductItem['name'],
    badge: d.badge as ProductItem['badge'],
    isHighlightedBadge: Boolean(d.is_highlighted_badge ?? d.isHighlightedBadge),
    description: d.description as ProductItem['description'],
    packSpec: (d.pack_spec || d.packSpec) as ProductItem['packSpec'],
    imageUrl: String(d.image_url || d.imageUrl || ''),
    imageAlt: String(d.image_alt || d.imageAlt || ''),
    origin: String(d.origin || ''),
    shelfLife: String(d.shelf_life || d.shelfLife || ''),
    moisture: String(d.moisture || ''),
    packOptions: Array.isArray(d.pack_options || d.packOptions)
      ? ((d.pack_options || d.packOptions) as string[])
      : [],
    gradeNotes: String(d.grade_notes || d.gradeNotes || ''),
    pricePerKg: Number(d.price_per_kg ?? d.pricePerKg ?? 0) || undefined,
    videoUrl: d.video_url || d.videoUrl ? String(d.video_url || d.videoUrl) : undefined,
  };
}

function mapGalleryDoc(id: string, d: Record<string, unknown>): GalleryItem {
  return {
    id,
    label: d.label as GalleryItem['label'],
    detail: d.detail as GalleryItem['detail'],
    imageUrl: String(d.image_url || d.imageUrl || ''),
    imageAlt: String(d.image_alt || d.imageAlt || ''),
  };
}

function mapReviewDoc(id: string, d: Record<string, unknown>): ReviewItem {
  return {
    id,
    name: String(d.name || ''),
    role: String(d.role || ''),
    quote: String(d.quote || ''),
  };
}

export function useSiteContent(): LiveSiteContent {
  const [content, setContent] = useState<LiveSiteContent>({
    products: PRODUCTS,
    gallery: GALLERY_ITEMS,
    reviews: REVIEWS,
    settings: DEFAULT_SITE_SETTINGS,
    loadedFromDb: false,
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const visible = snap.docs
          .map((d) => ({ id: d.id, data: d.data() }))
          .filter(({ data }) => data.is_visible === true)
          .sort(
            (a, b) =>
              (Number(a.data.sort_order) || 0) - (Number(b.data.sort_order) || 0)
          )
          .map(({ id, data }) => mapProductDoc(id, data));
        setContent((prev) => ({
          ...prev,
          products: visible.length > 0 ? visible : PRODUCTS,
          loadedFromDb: prev.loadedFromDb || visible.length > 0,
        }));
      },
      () => {}
    );

    const unsubGallery = onSnapshot(
      collection(db, 'gallery_items'),
      (snap) => {
        const visible = snap.docs
          .map((d) => ({ id: d.id, data: d.data() }))
          .filter(({ data }) => data.is_visible === true)
          .sort(
            (a, b) =>
              (Number(a.data.sort_order) || 0) - (Number(b.data.sort_order) || 0)
          )
          .map(({ id, data }) => mapGalleryDoc(id, data));
        setContent((prev) => ({
          ...prev,
          gallery: visible.length > 0 ? visible : GALLERY_ITEMS,
          loadedFromDb: prev.loadedFromDb || visible.length > 0,
        }));
      },
      () => {}
    );

    const unsubReviews = onSnapshot(
      collection(db, 'reviews'),
      (snap) => {
        const visible = snap.docs
          .map((d) => ({ id: d.id, data: d.data() }))
          .filter(
            ({ data }) => data.is_approved === true && data.is_visible === true
          )
          .sort(
            (a, b) =>
              (Number(a.data.sort_order) || 0) - (Number(b.data.sort_order) || 0)
          )
          .map(({ id, data }) => mapReviewDoc(id, data));
        setContent((prev) => ({
          ...prev,
          reviews: visible.length > 0 ? visible : REVIEWS,
          loadedFromDb: prev.loadedFromDb || visible.length > 0,
        }));
      },
      () => {}
    );

    const unsubSettings = onSnapshot(
      doc(db, 'site_settings', 'general'),
      (snap) => {
        if (!snap.exists()) return;
        const settingsData = snap.data();
        const mergedSettings: SiteGeneralSettings = {
          phones:
            Array.isArray(settingsData.phones) && settingsData.phones.length > 0
              ? (settingsData.phones as string[])
              : DEFAULT_SITE_SETTINGS.phones,
          whatsappNumber: String(
            settingsData.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber
          ),
          email: String(settingsData.email || DEFAULT_SITE_SETTINGS.email),
          address: String(settingsData.address || DEFAULT_SITE_SETTINGS.address),
          cities:
            Array.isArray(settingsData.cities) && settingsData.cities.length > 0
              ? (settingsData.cities as string[])
              : DEFAULT_SITE_SETTINGS.cities,
          heroTitle: String(settingsData.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle),
          heroSubtitle: String(
            settingsData.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle
          ),
          aboutTitle: String(settingsData.aboutTitle || DEFAULT_SITE_SETTINGS.aboutTitle),
          aboutP1: String(settingsData.aboutP1 || DEFAULT_SITE_SETTINGS.aboutP1),
          founderName: String(
            settingsData.founderName || DEFAULT_SITE_SETTINGS.founderName
          ),
          founderBadge: String(
            settingsData.founderBadge || DEFAULT_SITE_SETTINGS.founderBadge
          ),
          trustedSeal: String(
            settingsData.trustedSeal || DEFAULT_SITE_SETTINGS.trustedSeal
          ),
          founderP1: String(settingsData.founderP1 || DEFAULT_SITE_SETTINGS.founderP1),
          founderP2: String(settingsData.founderP2 || DEFAULT_SITE_SETTINGS.founderP2),
          founderImageUrl: String(
            settingsData.founderImageUrl || DEFAULT_SITE_SETTINGS.founderImageUrl
          ),
        };
        setContent((prev) => ({
          ...prev,
          settings: mergedSettings,
          loadedFromDb: true,
        }));
      },
      () => {}
    );

    return () => {
      unsubProducts();
      unsubGallery();
      unsubReviews();
      unsubSettings();
    };
  }, []);

  return content;
}
