import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CITIES,
  GALLERY_ITEMS,
  PRODUCTS,
  REVIEWS,
  UI_COPY,
} from '../data/balajiData';
import { db } from '../lib/firebase';
import { DEMO_ENQUIRIES, DEMO_ORDERS, DEMO_RATES, DEMO_RATE_HISTORY } from './demoData';

export interface SeedResult {
  created: string[];
  skipped: string[];
  failed: { collection: string; error: string }[];
}

async function isCollectionEmpty(name: string): Promise<boolean> {
  if (!db) return false;
  const snap = await getDocs(query(collection(db, name), limit(1)));
  return snap.empty;
}

export async function getMissingCollections(): Promise<string[]> {
  if (!db) return [];
  const names = [
    'products',
    'gallery_items',
    'reviews',
    'site_settings',
    'product_rates',
    'rate_history',
    'authorized_admins',
    'enquiries',
    'orders',
    'activity_logs',
  ];
  const results = await Promise.all(
    names.map(async (name) => {
      try {
        if (name === 'site_settings') {
          const docSnap = await getDoc(doc(db!, 'site_settings', 'general'));
          return docSnap.exists() ? null : name;
        }
        const empty = await isCollectionEmpty(name);
        return empty ? name : null;
      } catch {
        return null;
      }
    })
  );
  return results.filter((n): n is string => Boolean(n));
}

export async function seedAllFirestoreCollections(options: {
  adminEmail?: string | null;
  adminName?: string | null;
  adminUid?: string | null;
}): Promise<SeedResult> {
  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const created: string[] = [];
  const skipped: string[] = [];
  const failed: { collection: string; error: string }[] = [];
  const nowIso = new Date().toISOString();

  const runStep = async (name: string, fn: () => Promise<boolean>) => {
    try {
      const didCreate = await fn();
      if (didCreate) created.push(name);
      else skipped.push(name);
    } catch (err) {
      failed.push({
        collection: name,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  };

  // 1. products
  await runStep('products', async () => {
    if (!(await isCollectionEmpty('products'))) return false;
    const batch = writeBatch(db!);
    PRODUCTS.forEach((p, idx) => {
      batch.set(doc(db!, 'products', p.id), {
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
        updated_at: nowIso,
      });
    });
    await batch.commit();
    return true;
  });

  // 2. gallery_items
  await runStep('gallery_items', async () => {
    if (!(await isCollectionEmpty('gallery_items'))) return false;
    const batch = writeBatch(db!);
    GALLERY_ITEMS.forEach((g, idx) => {
      batch.set(doc(db!, 'gallery_items', g.id), {
        label: g.label,
        detail: g.detail,
        image_url: g.imageUrl,
        image_alt: g.imageAlt,
        sort_order: idx,
        is_visible: true,
      });
    });
    await batch.commit();
    return true;
  });

  // 3. reviews
  await runStep('reviews', async () => {
    if (!(await isCollectionEmpty('reviews'))) return false;
    const batch = writeBatch(db!);
    REVIEWS.forEach((r, idx) => {
      batch.set(doc(db!, 'reviews', r.id), {
        name: r.name,
        role: r.role,
        quote: r.quote,
        is_approved: true,
        is_visible: true,
        sort_order: idx,
      });
    });
    await batch.commit();
    return true;
  });

  // 4. site_settings
  await runStep('site_settings', async () => {
    const settingsRef = doc(db!, 'site_settings', 'general');
    const settingsSnap = await getDoc(settingsRef);
    if (settingsSnap.exists()) return false;
    await setDoc(settingsRef, {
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
      updated_at: nowIso,
    });
    return true;
  });

  // 5. product_rates
  await runStep('product_rates', async () => {
    if (!(await isCollectionEmpty('product_rates'))) return false;
    const batch = writeBatch(db!);
    DEMO_RATES.forEach((rate) => {
      batch.set(doc(db!, 'product_rates', rate.id), {
        product_name: rate.product_name,
        grade: rate.grade,
        rate_per_kg: rate.rate_per_kg,
        box_weight_kg: rate.box_weight_kg,
        moq_boxes: rate.moq_boxes,
        notes: rate.notes,
        updated_at: nowIso,
      });
    });
    await batch.commit();
    return true;
  });

  // 6. rate_history
  await runStep('rate_history', async () => {
    if (!(await isCollectionEmpty('rate_history'))) return false;
    const batch = writeBatch(db!);
    DEMO_RATE_HISTORY.forEach((entry) => {
      batch.set(doc(db!, 'rate_history', entry.id), {
        product_name: entry.product_name,
        old_rate_per_kg: entry.old_rate_per_kg,
        new_rate_per_kg: entry.new_rate_per_kg,
        changed_by: options.adminName || options.adminEmail || 'Owner',
        changed_at: nowIso,
      });
    });
    await batch.commit();
    return true;
  });

  // 7. authorized_admins
  await runStep('authorized_admins', async () => {
    if (!(await isCollectionEmpty('authorized_admins'))) return false;
    const identifier = options.adminEmail || options.adminUid || 'owner@balajimall';
    await setDoc(doc(db!, 'authorized_admins', identifier), {
      email: options.adminEmail || identifier,
      role: 'owner',
      added_at: nowIso,
      added_by: options.adminUid || 'system',
    });
    return true;
  });

  // 8. enquiries
  await runStep('enquiries', async () => {
    if (!(await isCollectionEmpty('enquiries'))) return false;
    const batch = writeBatch(db!);
    DEMO_ENQUIRIES.forEach((enq) => {
      batch.set(doc(db!, 'enquiries', enq.id), {
        reference_code: enq.reference_code,
        product: enq.product,
        name: enq.name,
        phone: enq.phone,
        boxes: enq.boxes,
        city: enq.city,
        status: enq.status,
        notes: enq.notes,
        created_at: enq.created_at,
        updated_at: enq.updated_at,
        server_created_at: serverTimestamp(),
      });
    });
    await batch.commit();
    return true;
  });

  // 9. orders
  await runStep('orders', async () => {
    if (!(await isCollectionEmpty('orders'))) return false;
    const batch = writeBatch(db!);
    DEMO_ORDERS.forEach((ord) => {
      batch.set(doc(db!, 'orders', ord.id), {
        order_number: ord.order_number,
        customer_name: ord.customer_name,
        phone: ord.phone,
        city: ord.city,
        product: ord.product,
        pack_size: ord.pack_size,
        boxes: ord.boxes,
        rate_per_kg: ord.rate_per_kg,
        total_amount: ord.total_amount,
        status: ord.status,
        lr_number: ord.lr_number,
        notes: ord.notes,
        created_at: ord.created_at,
        updated_at: ord.updated_at,
        server_created_at: serverTimestamp(),
      });
    });
    await batch.commit();
    return true;
  });

  // 10. activity_logs
  await runStep('activity_logs', async () => {
    if (!(await isCollectionEmpty('activity_logs'))) return false;
    await addDoc(collection(db!, 'activity_logs'), {
      action: 'firestore_initialized',
      details: `Initialized collections: ${created.join(', ') || 'verified all'}`,
      actor_email: options.adminEmail || 'owner',
      actor_uid: options.adminUid || '',
      created_at: nowIso,
    });
    return true;
  });

  return { created, skipped, failed };
}
