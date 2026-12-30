import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import {
  CITIES,
  GALLERY_ITEMS,
  GalleryItem,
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
  founderP1: string;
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
  founderP1: UI_COPY.en.founderP1,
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

    let cancelled = false;

    async function fetchLive() {
      if (!db) return;
      try {
        const [prodSnap, galSnap, revSnap, settingsSnap] = await Promise.all([
          getDocs(collection(db, 'products')).catch(() => null),
          getDocs(collection(db, 'gallery_items')).catch(() => null),
          getDocs(collection(db, 'reviews')).catch(() => null),
          getDoc(doc(db, 'site_settings', 'general')).catch(() => null),
        ]);

        if (cancelled) return;

        const visibleProducts = prodSnap
          ? prodSnap.docs
              .map((docSnap) => ({ id: docSnap.id, data: docSnap.data() }))
              .filter(({ data }) => data.is_visible === true)
              .sort(
                (a, b) =>
                  (Number(a.data.sort_order) || 0) -
                  (Number(b.data.sort_order) || 0)
              )
              .map(({ id, data }) => mapProductDoc(id, data))
          : [];

        const visibleGallery = galSnap
          ? galSnap.docs
              .map((docSnap) => ({ id: docSnap.id, data: docSnap.data() }))
              .filter(({ data }) => data.is_visible === true)
              .sort(
                (a, b) =>
                  (Number(a.data.sort_order) || 0) -
                  (Number(b.data.sort_order) || 0)
              )
              .map(({ id, data }) => mapGalleryDoc(id, data))
          : [];

        const visibleReviews = revSnap
          ? revSnap.docs
              .map((docSnap) => ({ id: docSnap.id, data: docSnap.data() }))
              .filter(
                ({ data }) => data.is_approved === true && data.is_visible === true
              )
              .sort(
                (a, b) =>
                  (Number(a.data.sort_order) || 0) -
                  (Number(b.data.sort_order) || 0)
              )
              .map(({ id, data }) => mapReviewDoc(id, data))
          : [];

        const settingsData = settingsSnap?.exists() ? settingsSnap.data() : null;
        const mergedSettings: SiteGeneralSettings = settingsData
          ? {
              phones: Array.isArray(settingsData.phones) && settingsData.phones.length > 0
                ? (settingsData.phones as string[])
                : DEFAULT_SITE_SETTINGS.phones,
              whatsappNumber: String(
                settingsData.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber
              ),
              email: String(settingsData.email || DEFAULT_SITE_SETTINGS.email),
              address: String(settingsData.address || DEFAULT_SITE_SETTINGS.address),
              cities: Array.isArray(settingsData.cities) && settingsData.cities.length > 0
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
              founderP1: String(settingsData.founderP1 || DEFAULT_SITE_SETTINGS.founderP1),
            }
          : DEFAULT_SITE_SETTINGS;

        setContent({
          products: visibleProducts.length > 0 ? visibleProducts : PRODUCTS,
          gallery: visibleGallery.length > 0 ? visibleGallery : GALLERY_ITEMS,
          reviews: visibleReviews.length > 0 ? visibleReviews : REVIEWS,
          settings: mergedSettings,
          loadedFromDb:
            visibleProducts.length > 0 ||
            visibleGallery.length > 0 ||
            visibleReviews.length > 0 ||
            Boolean(settingsData),
        });
      } catch {
        // Fallback to balajiData.ts silently
      }
    }

    void fetchLive();
    return () => {
      cancelled = true;
    };
  }, []);

  return content;
}
