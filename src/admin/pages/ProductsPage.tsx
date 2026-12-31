import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, RefreshCw, Trash2, Upload, Video } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PRODUCTS, ProductCategory } from '../../data/balajiData';
import { productArt } from '../../components/ResilientImage';
import { db, uploadSiteMedia, uploadSiteVideo } from '../../lib/firebase';
import { ProductRow, StockStatus } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import {
  DEMO_PRODUCTS,
  getDemoProducts,
  isFirestorePermissionError,
  setDemoProducts,
} from '../demoData';

interface ProductFormState {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  nameEn: string;
  nameHi: string;
  nameFr: string;
  badgeEn: string;
  badgeHi: string;
  badgeFr: string;
  descEn: string;
  descHi: string;
  descFr: string;
  packEn: string;
  packHi: string;
  packFr: string;
  imageUrl: string;
  imageAlt: string;
  videoUrl: string;
  origin: string;
  shelfLife: string;
  moisture: string;
  packOptionsText: string;
  gradeNotes: string;
  pricePerKg: string;
  stockStatus: StockStatus;
  isVisible: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  category: 'green-golden',
  nameEn: '',
  nameHi: '',
  nameFr: '',
  badgeEn: 'Grade A',
  badgeHi: 'ग्रेड A',
  badgeFr: 'Grade A',
  descEn: '',
  descHi: '',
  descFr: '',
  packEn: '15 kg Box · Wholesale',
  packHi: '15 किग्रा बॉक्स · थोक',
  packFr: 'Carton 15 kg · Gros',
  imageUrl: '/img/green.webp',
  imageAlt: 'Wholesale raisins',
  videoUrl: '',
  origin: 'Solapur & Sangli, Maharashtra',
  shelfLife: '12 Months (cool, dry storage)',
  moisture: '13% – 15%',
  packOptionsText: '15 kg Master Carton, 10 kg Bulk Pack, 5 kg Retail Bag',
  gradeNotes: '',
  pricePerKg: '250',
  stockStatus: 'in_stock',
  isVisible: true,
};

export function ProductsPage() {
  const { isDemoSession } = useAuth();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadProducts = async () => {
    if (isDemoSession) {
      setProducts(getDemoProducts());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(
        query(collection(db, 'products'), orderBy('sort_order', 'asc'))
      );
      setProducts(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProductRow, 'id'>),
        }))
      );
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        setProducts(DEMO_PRODUCTS);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load products.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, [isDemoSession]);

  const handleSeedProducts = async () => {
    if (isDemoSession) {
      setProducts(DEMO_PRODUCTS);
      setDemoProducts(DEMO_PRODUCTS);
      setSuccess('Loaded default products into demo session.');
      return;
    }
    if (!db) return;
    setSaving(true);
    setError(null);
    try {
      const batch = writeBatch(db);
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
          price_per_kg: p.pricePerKg || 0,
          video_url: p.videoUrl || '',
          stock_status: 'in_stock',
          is_visible: true,
          sort_order: idx,
          updated_at: new Date().toISOString(),
        });
      });
      await batch.commit();
      await loadProducts();
      setSuccess('Copied all default products into Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed products.');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (p: ProductRow) => {
    setEditingId(p.id);
    setConfirmDeleteId(null);
    setError(null);
    setForm({
      id: p.id,
      category: p.category || 'green-golden',
      nameEn: p.name?.en || '',
      nameHi: p.name?.hi || '',
      nameFr: p.name?.fr || '',
      badgeEn: p.badge?.en || '',
      badgeHi: p.badge?.hi || '',
      badgeFr: p.badge?.fr || '',
      descEn: p.description?.en || '',
      descHi: p.description?.hi || '',
      descFr: p.description?.fr || '',
      packEn: p.pack_spec?.en || '',
      packHi: p.pack_spec?.hi || '',
      packFr: p.pack_spec?.fr || '',
      imageUrl: p.image_url || '/img/green.webp',
      imageAlt: p.image_alt || p.name?.en || 'Wholesale raisins',
      videoUrl: p.video_url || '',
      origin: p.origin || '',
      shelfLife: p.shelf_life || '',
      moisture: p.moisture || '',
      packOptionsText: Array.isArray(p.pack_options) ? p.pack_options.join(', ') : '',
      gradeNotes: p.grade_notes || '',
      pricePerKg: String(p.price_per_kg ?? ''),
      stockStatus: p.stock_status || 'in_stock',
      isVisible: p.is_visible !== false,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isDemoSession) {
      const localUrl = URL.createObjectURL(file);
      setForm((f) => ({ ...f, imageUrl: localUrl }));
      setSuccess('Preview image loaded in demo session.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const url = await uploadSiteMedia(file, 'products');
      setForm((f) => ({ ...f, imageUrl: url }));
      setSuccess('Image uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isDemoSession) {
      const localUrl = URL.createObjectURL(file);
      setForm((f) => ({ ...f, videoUrl: localUrl }));
      setSuccess('Preview video loaded in demo session.');
      return;
    }
    setUploadingVideo(true);
    setError(null);
    try {
      const url = await uploadSiteVideo(file, 'products');
      setForm((f) => ({ ...f, videoUrl: url }));
      if (editingId && db) {
        await updateDoc(doc(db, 'products', editingId), {
          video_url: url,
          updated_at: new Date().toISOString(),
        });
        setProducts((prev) =>
          prev.map((item) => (item.id === editingId ? { ...item, video_url: url } : item))
        );
        setSuccess('Video uploaded and saved to Firestore.');
      } else {
        setSuccess('Video uploaded to Firebase Storage. Click "Save Product" to publish.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim()) {
      setError('English product name is required.');
      return;
    }

    const docId =
      editingId ||
      (form.id.trim() || form.nameEn.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'));

    const payload: Omit<ProductRow, 'id'> = {
      category: form.category,
      name: { en: form.nameEn.trim(), hi: form.nameHi.trim() || form.nameEn.trim(), fr: form.nameFr.trim() || form.nameEn.trim() },
      badge: { en: form.badgeEn.trim(), hi: form.badgeHi.trim() || form.badgeEn.trim(), fr: form.badgeFr.trim() || form.badgeEn.trim() },
      is_highlighted_badge: editingId
        ? Boolean(products.find((p) => p.id === editingId)?.is_highlighted_badge)
        : false,
      description: { en: form.descEn.trim(), hi: form.descHi.trim() || form.descEn.trim(), fr: form.descFr.trim() || form.descEn.trim() },
      pack_spec: { en: form.packEn.trim(), hi: form.packHi.trim() || form.packEn.trim(), fr: form.packFr.trim() || form.packEn.trim() },
      image_url: form.imageUrl.trim() || productArt(docId),
      image_alt: form.imageAlt.trim() || form.nameEn.trim(),
      video_url: form.videoUrl.trim(),
      origin: form.origin.trim(),
      shelf_life: form.shelfLife.trim(),
      moisture: form.moisture.trim(),
      pack_options: form.packOptionsText.split(',').map((s) => s.trim()).filter(Boolean),
      grade_notes: form.gradeNotes.trim(),
      price_per_kg: Math.max(0, Number(form.pricePerKg) || 0),
      stock_status: form.stockStatus,
      is_visible: form.isVisible,
      sort_order: editingId
        ? products.find((p) => p.id === editingId)?.sort_order ?? 0
        : products.length,
      updated_at: new Date().toISOString(),
    };

    if (isDemoSession) {
      const nextRow: ProductRow = { id: docId, ...payload };
      const updated = editingId
        ? products.map((p) => (p.id === editingId ? nextRow : p))
        : [...products, nextRow];
      setProducts(updated);
      setDemoProducts(updated);
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSuccess('Product saved in demo session.');
      return;
    }

    if (!db) return;
    setSaving(true);
    setError(null);
    try {
      await setDoc(doc(db, 'products', docId), payload, { merge: true });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadProducts();
      setSuccess('Product saved to Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (p: ProductRow) => {
    const nextVisible = !p.is_visible;
    if (isDemoSession) {
      const updated = products.map((item) =>
        item.id === p.id ? { ...item, is_visible: nextVisible } : item
      );
      setProducts(updated);
      setDemoProducts(updated);
      setSuccess(`${p.name?.en || 'Product'} is now ${nextVisible ? 'visible' : 'hidden'}.`);
      return;
    }
    if (!db) return;
    setBusyId(p.id);
    setError(null);
    try {
      await updateDoc(doc(db, 'products', p.id), { is_visible: nextVisible });
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, is_visible: nextVisible } : item))
      );
      setSuccess(`${p.name?.en || 'Product'} is now ${nextVisible ? 'visible' : 'hidden'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const moveProduct = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((item, i) => ({ ...item, sort_order: i }));

    if (isDemoSession) {
      setProducts(reindexed);
      setDemoProducts(reindexed);
      setSuccess('Product order updated.');
      return;
    }
    if (!db) return;

    setBusyId(moved.id);
    setError(null);
    try {
      const batch = writeBatch(db);
      reindexed.forEach((item, i) => {
        batch.update(doc(db!, 'products', item.id), { sort_order: i });
      });
      await batch.commit();
      setProducts(reindexed);
      setSuccess('Product order updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder product.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (p: ProductRow) => {
    if (isDemoSession) {
      const updated = products.filter((item) => item.id !== p.id);
      setProducts(updated);
      setDemoProducts(updated);
      setConfirmDeleteId(null);
      setSuccess(`Deleted ${p.name?.en || 'product'}.`);
      return;
    }
    if (!db) return;
    setBusyId(p.id);
    setError(null);
    try {
      await deleteDoc(doc(db, 'products', p.id));
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      setConfirmDeleteId(null);
      setSuccess(`Deleted ${p.name?.en || 'product'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Products</Heading>
          <Text type="supporting" color="secondary">
            Manage wholesale raisin varieties in English, Hindi, and French.
          </Text>
        </Stack>
        <Stack direction="horizontal" gap={2} wrap="wrap">
          {products.length === 0 && !loading && (
            <Button
              label="Import Default Products"
              variant="secondary"
              size="sm"
              isLoading={saving}
              onClick={() => void handleSeedProducts()}
            />
          )}
          <Button
            label="Refresh"
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => void loadProducts()}
          />
          <Button
            label="Add Product"
            variant="primary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_FORM);
              setShowForm(true);
            }}
          />
        </Stack>
      </Stack>

      {error && <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />}
      {success && <Banner status="success" title="Success" description={success} isDismissable onDismiss={() => setSuccess(null)} />}

      {showForm && (
        <Card padding={5}>
          <form onSubmit={handleSave}>
            <Stack gap={4}>
              <Heading level={3}>{editingId ? 'Edit Product' : 'Add New Product'}</Heading>
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="Name (English)" value={form.nameEn} onChange={(v) => setForm({ ...form, nameEn: v })} width={240} />
                <TextInput label="Name (Hindi)" value={form.nameHi} onChange={(v) => setForm({ ...form, nameHi: v })} width={240} />
                <TextInput label="Name (French)" value={form.nameFr} onChange={(v) => setForm({ ...form, nameFr: v })} width={240} />
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="Badge (English)" value={form.badgeEn} onChange={(v) => setForm({ ...form, badgeEn: v })} width={200} />
                <TextInput label="Badge (Hindi)" value={form.badgeHi} onChange={(v) => setForm({ ...form, badgeHi: v })} width={200} />
                <TextInput label="Badge (French)" value={form.badgeFr} onChange={(v) => setForm({ ...form, badgeFr: v })} width={200} />
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="Description (English)" value={form.descEn} onChange={(v) => setForm({ ...form, descEn: v })} width={260} />
                <TextInput label="Description (Hindi)" value={form.descHi} onChange={(v) => setForm({ ...form, descHi: v })} width={260} />
                <TextInput label="Description (French)" value={form.descFr} onChange={(v) => setForm({ ...form, descFr: v })} width={260} />
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                <Stack gap={1}>
                  <label className="text-xs font-medium">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as Exclude<ProductCategory, 'all'> })}
                    className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
                  >
                    <option value="green-golden">Green & Golden</option>
                    <option value="brown-black">Brown & Black</option>
                    <option value="mix">Mix Blends</option>
                  </select>
                </Stack>
                <Stack gap={1}>
                  <label className="text-xs font-medium">Stock Status</label>
                  <select
                    value={form.stockStatus}
                    onChange={(e) => setForm({ ...form, stockStatus: e.target.value as StockStatus })}
                    className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </Stack>
                <TextInput label="Image URL" value={form.imageUrl} onChange={(v) => setForm({ ...form, imageUrl: v })} width={280} />
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 bg-white text-xs font-medium cursor-pointer">
                  <Upload size={14} />
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                <TextInput
                  label="Product Video URL (MP4, WebM, GIF, or YouTube)"
                  value={form.videoUrl}
                  onChange={(v) => setForm({ ...form, videoUrl: v })}
                  placeholder="https://... or upload MP4/WebM/GIF"
                  width={360}
                />
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 bg-white text-xs font-medium cursor-pointer">
                  <Upload size={14} />
                  <span>{uploadingVideo ? 'Uploading...' : 'Upload Video'}</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,image/gif"
                    className="hidden"
                    onChange={(e) => void handleVideoUpload(e)}
                    disabled={uploadingVideo}
                  />
                </label>
                {form.videoUrl && (
                  <Button
                    label="Clear Video"
                    size="sm"
                    variant="ghost"
                    onClick={() => setForm({ ...form, videoUrl: '' })}
                  />
                )}
              </Stack>
              {form.videoUrl && (
                <Stack gap={1}>
                  <Text size="sm" color="secondary">Video Preview</Text>
                  {/\.gif(\?|#|$)/i.test(form.videoUrl) ? (
                    <img
                      src={form.videoUrl}
                      alt="Product video preview"
                      className="w-48 h-28 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <video
                      src={form.videoUrl}
                      controls
                      muted
                      playsInline
                      className="w-48 h-28 rounded-lg object-cover border border-gray-200 bg-black"
                    />
                  )}
                </Stack>
              )}
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="Price (₹/kg)" value={form.pricePerKg} onChange={(v) => setForm({ ...form, pricePerKg: v })} width={140} />
                <TextInput label="Origin" value={form.origin} onChange={(v) => setForm({ ...form, origin: v })} width={240} />
                <TextInput label="Moisture" value={form.moisture} onChange={(v) => setForm({ ...form, moisture: v })} width={160} />
                <TextInput label="Shelf Life" value={form.shelfLife} onChange={(v) => setForm({ ...form, shelfLife: v })} width={220} />
              </Stack>
              <TextInput label="Pack Options (comma-separated)" value={form.packOptionsText} onChange={(v) => setForm({ ...form, packOptionsText: v })} width="100%" />
              <TextInput label="Grade Notes" value={form.gradeNotes} onChange={(v) => setForm({ ...form, gradeNotes: v })} width="100%" />
              <Stack direction="horizontal" gap={2}>
                <Button type="submit" label={saving ? 'Saving...' : 'Save Product'} variant="primary" isLoading={saving} />
                <Button label="Cancel" variant="ghost" onClick={() => setShowForm(false)} />
              </Stack>
            </Stack>
          </form>
        </Card>
      )}

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}>
          <Spinner size="lg" />
        </Stack>
      ) : products.length === 0 ? (
        <Card padding={6}>
          <Text color="secondary">No products in Firestore yet. Click "Import Default Products" above to populate them.</Text>
        </Card>
      ) : (
        <Stack gap={3}>
          {products.map((p, idx) => (
            <Card key={p.id} padding={4}>
              <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
                <Stack direction="horizontal" gap={3} vAlign="center">
                  <img
                    src={p.image_url || productArt(p.id)}
                    alt={p.image_alt || p.name?.en}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = productArt(p.id);
                    }}
                    className="w-14 h-14 rounded-lg object-cover border border-gray-200"
                  />
                  {p.video_url && (
                    /\.gif(\?|#|$)/i.test(p.video_url) || p.video_url.startsWith('data:image/gif') ? (
                      <img
                        src={p.video_url}
                        alt={`${p.name?.en || 'Product'} video`}
                        className="w-14 h-14 rounded-lg object-cover border border-purple-200"
                      />
                    ) : (
                      <video
                        src={p.video_url}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-14 h-14 rounded-lg object-cover border border-purple-200 bg-black"
                      />
                    )
                  )}
                  <Stack gap={1}>
                    <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                      <Text weight="semibold">{p.name.en}</Text>
                      {p.price_per_kg ? (
                        <Badge label={`₹${p.price_per_kg}/kg`} variant="blue" />
                      ) : null}
                      <Badge label={p.badge.en} variant="gray" />
                      {p.video_url ? <Badge label="Video" variant="purple" /> : null}
                      <Badge
                        label={p.stock_status === 'in_stock' ? 'In Stock' : p.stock_status === 'low_stock' ? 'Low Stock' : 'Out of Stock'}
                        variant={p.stock_status === 'in_stock' ? 'green' : p.stock_status === 'low_stock' ? 'yellow' : 'red'}
                      />
                      {!p.is_visible && <Badge label="Hidden" variant="gray" />}
                    </Stack>
                    <Text size="sm" color="secondary">{p.origin} · {p.moisture}</Text>
                  </Stack>
                </Stack>
                <Stack direction="horizontal" gap={1.5} wrap="wrap">
                  <Button
                    label="Move up"
                    isIconOnly
                    icon={<ArrowUp size={14} />}
                    size="sm"
                    variant="ghost"
                    isDisabled={idx === 0 || busyId === p.id}
                    onClick={() => void moveProduct(idx, -1)}
                  />
                  <Button
                    label="Move down"
                    isIconOnly
                    icon={<ArrowDown size={14} />}
                    size="sm"
                    variant="ghost"
                    isDisabled={idx === products.length - 1 || busyId === p.id}
                    onClick={() => void moveProduct(idx, 1)}
                  />
                  <Button
                    label={p.is_visible ? 'Hide' : 'Show'}
                    size="sm"
                    variant="secondary"
                    icon={p.is_visible ? <EyeOff size={14} /> : <Eye size={14} />}
                    isDisabled={busyId === p.id}
                    onClick={() => void toggleVisibility(p)}
                  />
                  <Button
                    label={p.video_url ? 'Edit Video' : 'Add Video'}
                    size="sm"
                    variant="secondary"
                    icon={<Video size={14} />}
                    isDisabled={busyId === p.id}
                    onClick={() => openEdit(p)}
                  />
                  <Button
                    label="Edit"
                    size="sm"
                    variant="secondary"
                    isDisabled={busyId === p.id}
                    onClick={() => openEdit(p)}
                  />
                  {confirmDeleteId === p.id ? (
                    <>
                      <Button
                        label="Confirm Delete"
                        size="sm"
                        variant="destructive"
                        icon={<Trash2 size={14} />}
                        isLoading={busyId === p.id}
                        onClick={() => void handleDelete(p)}
                      />
                      <Button
                        label="Cancel"
                        size="sm"
                        variant="ghost"
                        isDisabled={busyId === p.id}
                        onClick={() => setConfirmDeleteId(null)}
                      />
                    </>
                  ) : (
                    <Button
                      label="Delete"
                      size="sm"
                      variant="destructive"
                      icon={<Trash2 size={14} />}
                      isDisabled={busyId === p.id}
                      onClick={() => setConfirmDeleteId(p.id)}
                    />
                  )}
                </Stack>
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
