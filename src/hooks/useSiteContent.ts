import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import {
  GALLERY_ITEMS,
  GalleryItem,
  PRODUCTS,
  ProductItem,
  REVIEWS,
  ReviewItem,
} from '../data/balajiData';
import { db, isFirebaseConfigured } from '../lib/firebase';

export interface LiveSiteContent {
  products: ProductItem[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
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
    loadedFromDb: false,
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let cancelled = false;

    async function fetchLive() {
      if (!db) return;
      try {
        const [prodSnap, galSnap, revSnap] = await Promise.all([
          getDocs(collection(db, 'products')).catch(() => null),
          getDocs(collection(db, 'gallery_items')).catch(() => null),
          getDocs(collection(db, 'reviews')).catch(() => null),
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

        setContent({
          products: visibleProducts.length > 0 ? visibleProducts : PRODUCTS,
          gallery: visibleGallery.length > 0 ? visibleGallery : GALLERY_ITEMS,
          reviews: visibleReviews.length > 0 ? visibleReviews : REVIEWS,
          loadedFromDb:
            visibleProducts.length > 0 ||
            visibleGallery.length > 0 ||
            visibleReviews.length > 0,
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
