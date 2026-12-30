import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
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
          getDocs(
            query(
              collection(db, 'products'),
              where('is_visible', '==', true),
              orderBy('sort_order', 'asc')
            )
          ).catch(() => null),
          getDocs(
            query(
              collection(db, 'gallery_items'),
              where('is_visible', '==', true),
              orderBy('sort_order', 'asc')
            )
          ).catch(() => null),
          getDocs(
            query(
              collection(db, 'reviews'),
              where('is_approved', '==', true),
              where('is_visible', '==', true),
              orderBy('sort_order', 'asc')
            )
          ).catch(() => null),
        ]);

        if (cancelled) return;

        setContent({
          products:
            prodSnap && !prodSnap.empty
              ? (prodSnap.docs.map((d) => ({
                  id: d.id,
                  ...d.data(),
                })) as ProductItem[])
              : PRODUCTS,
          gallery:
            galSnap && !galSnap.empty
              ? (galSnap.docs.map((d) => ({
                  id: d.id,
                  ...d.data(),
                })) as GalleryItem[])
              : GALLERY_ITEMS,
          reviews:
            revSnap && !revSnap.empty
              ? (revSnap.docs.map((d) => ({
                  id: d.id,
                  ...d.data(),
                })) as ReviewItem[])
              : REVIEWS,
          loadedFromDb: Boolean(
            (prodSnap && !prodSnap.empty) ||
              (galSnap && !galSnap.empty) ||
              (revSnap && !revSnap.empty)
          ),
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
