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
          ? (prodSnap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .filter((p: Record<string, unknown>) => p.is_visible === true)
              .sort(
                (a: Record<string, unknown>, b: Record<string, unknown>) =>
                  (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)
              ) as unknown as ProductItem[])
          : [];

        const visibleGallery = galSnap
          ? (galSnap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .filter((g: Record<string, unknown>) => g.is_visible === true)
              .sort(
                (a: Record<string, unknown>, b: Record<string, unknown>) =>
                  (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)
              ) as unknown as GalleryItem[])
          : [];

        const visibleReviews = revSnap
          ? (revSnap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .filter(
                (r: Record<string, unknown>) =>
                  r.is_approved === true && r.is_visible === true
              )
              .sort(
                (a: Record<string, unknown>, b: Record<string, unknown>) =>
                  (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)
              ) as unknown as ReviewItem[])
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
