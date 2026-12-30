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
import { Check, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { GALLERY_ITEMS, REVIEWS } from '../../data/balajiData';
import { db, uploadSiteMedia } from '../../lib/firebase';
import { GalleryRow, ReviewRow } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import {
  DEMO_GALLERY,
  DEMO_REVIEWS,
  getDemoGallery,
  getDemoReviews,
  isFirestorePermissionError,
  setDemoGallery,
  setDemoReviews,
} from '../demoData';

export function GalleryReviewsPage() {
  const { isDemoSession } = useAuth();
  const [gallery, setGallery] = useState<GalleryRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [gLabel, setGLabel] = useState('');
  const [gDetail, setGDetail] = useState('');
  const [gUrl, setGUrl] = useState('/img/mix.webp');
  const [uploading, setUploading] = useState(false);

  const [rName, setRName] = useState('');
  const [rRole, setRRole] = useState('Wholesale Buyer');
  const [rQuote, setRQuote] = useState('');

  const loadAll = async () => {
    if (isDemoSession) {
      setGallery(getDemoGallery());
      setReviews(getDemoReviews());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      const [gSnap, rSnap] = await Promise.all([
        getDocs(query(collection(db, 'gallery_items'), orderBy('sort_order', 'asc'))),
        getDocs(query(collection(db, 'reviews'), orderBy('sort_order', 'asc'))),
      ]);
      setGallery(gSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryRow, 'id'>) })));
      setReviews(rSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRow, 'id'>) })));
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        setGallery(DEMO_GALLERY);
        setReviews(DEMO_REVIEWS);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load gallery & reviews.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [isDemoSession]);

  const seedDefaults = async () => {
    if (isDemoSession) {
      setGallery(DEMO_GALLERY);
      setReviews(DEMO_REVIEWS);
      setDemoGallery(DEMO_GALLERY);
      setDemoReviews(DEMO_REVIEWS);
      setSuccess('Loaded default gallery & reviews in demo session.');
      return;
    }
    if (!db) return;
    const batch = writeBatch(db);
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
    await loadAll();
    setSuccess('Imported default gallery & reviews to Firestore.');
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isDemoSession) {
      setGUrl(URL.createObjectURL(file));
      setSuccess('Preview gallery image loaded in demo session.');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadSiteMedia(file, 'gallery');
      setGUrl(url);
      setSuccess('Gallery image uploaded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!gLabel.trim()) return;
    const id = `g-${Date.now()}`;
    const newItem: GalleryRow = {
      id,
      label: { en: gLabel.trim(), hi: gLabel.trim(), fr: gLabel.trim() },
      detail: { en: gDetail.trim(), hi: gDetail.trim(), fr: gDetail.trim() },
      image_url: gUrl.trim(),
      image_alt: gLabel.trim(),
      sort_order: gallery.length,
      is_visible: true,
    };
    if (isDemoSession) {
      const updated = [...gallery, newItem];
      setGallery(updated);
      setDemoGallery(updated);
      setGLabel('');
      setGDetail('');
      setSuccess('Gallery item added.');
      return;
    }
    if (!db) return;
    await setDoc(doc(db, 'gallery_items', id), {
      label: newItem.label,
      detail: newItem.detail,
      image_url: newItem.image_url,
      image_alt: newItem.image_alt,
      sort_order: newItem.sort_order,
      is_visible: true,
    });
    setGLabel('');
    setGDetail('');
    await loadAll();
    setSuccess('Gallery item added.');
  };

  const addReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!rName.trim() || !rQuote.trim()) return;
    const id = `r-${Date.now()}`;
    const newReview: ReviewRow = {
      id,
      name: rName.trim(),
      role: rRole.trim() || 'Wholesale Buyer',
      quote: rQuote.trim(),
      is_approved: true,
      is_visible: true,
      sort_order: reviews.length,
    };
    if (isDemoSession) {
      const updated = [...reviews, newReview];
      setReviews(updated);
      setDemoReviews(updated);
      setRName('');
      setRQuote('');
      setSuccess('Review added.');
      return;
    }
    if (!db) return;
    await setDoc(doc(db, 'reviews', id), {
      name: newReview.name,
      role: newReview.role,
      quote: newReview.quote,
      is_approved: true,
      is_visible: true,
      sort_order: newReview.sort_order,
    });
    setRName('');
    setRQuote('');
    await loadAll();
    setSuccess('Review added.');
  };

  return (
    <Stack gap={6}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Heading level={1}>Gallery & Reviews</Heading>
        {(gallery.length === 0 || reviews.length === 0) && !loading && (
          <Button label="Import Default Gallery & Reviews" variant="secondary" size="sm" onClick={() => void seedDefaults()} />
        )}
      </Stack>

      {error && <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />}
      {success && <Banner status="success" title="Saved" description={success} isDismissable onDismiss={() => setSuccess(null)} />}

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}><Spinner size="lg" /></Stack>
      ) : (
        <>
          <Card padding={5}>
            <Stack gap={4}>
              <Heading level={3}>Gallery</Heading>
              <form onSubmit={addGallery}>
                <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                  <TextInput label="Caption" value={gLabel} onChange={setGLabel} placeholder="e.g., Golden Raisins" width={200} />
                  <TextInput label="Detail" value={gDetail} onChange={setGDetail} placeholder="Short description" width={240} />
                  <TextInput label="Image URL" value={gUrl} onChange={setGUrl} width={220} />
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 text-xs cursor-pointer">
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
                  </label>
                  <Button type="submit" label="Add" variant="primary" size="sm" icon={<Plus size={14} />} />
                </Stack>
              </form>
              <Stack gap={2}>
                {gallery.map((g) => (
                  <Stack key={g.id} direction="horizontal" justify="between" vAlign="center" gap={3} padding={2}>
                    <Stack direction="horizontal" gap={3} vAlign="center">
                      <img src={g.image_url} alt={g.image_alt} className="w-12 h-12 rounded object-cover" />
                      <Stack>
                        <Text weight="semibold">{g.label.en}</Text>
                        <Text size="sm" color="secondary">{g.detail.en}</Text>
                      </Stack>
                    </Stack>
                    <Button
                      label="Delete"
                      variant="destructive"
                      size="sm"
                      icon={<Trash2 size={14} />}
                      onClick={async () => {
                        if (!window.confirm(`Delete "${g.label.en}"?`)) return;
                        if (isDemoSession) {
                          const updated = gallery.filter((item) => item.id !== g.id);
                          setGallery(updated);
                          setDemoGallery(updated);
                          return;
                        }
                        if (!db) return;
                        await deleteDoc(doc(db, 'gallery_items', g.id));
                        await loadAll();
                      }}
                    />
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>

          <Card padding={5}>
            <Stack gap={4}>
              <Heading level={3}>Customer Reviews</Heading>
              <form onSubmit={addReview}>
                <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                  <TextInput label="Buyer Name" value={rName} onChange={setRName} width={200} />
                  <TextInput label="Role" value={rRole} onChange={setRRole} width={180} />
                  <TextInput label="Quote" value={rQuote} onChange={setRQuote} width={300} />
                  <Button type="submit" label="Add Review" variant="primary" size="sm" icon={<Plus size={14} />} />
                </Stack>
              </form>
              <Stack gap={2}>
                {reviews.map((r) => (
                  <Card key={r.id} padding={3}>
                    <Stack direction="horizontal" justify="between" vAlign="start" wrap="wrap" gap={3}>
                      <Stack gap={1} maxWidth={600}>
                        <Stack direction="horizontal" gap={2} vAlign="center">
                          <Text weight="semibold">{r.name}</Text>
                          <Text size="sm" color="secondary">({r.role})</Text>
                          <Badge label={r.is_approved ? 'Approved' : 'Pending'} variant={r.is_approved ? 'green' : 'yellow'} />
                          {!r.is_visible && <Badge label="Hidden" variant="gray" />}
                        </Stack>
                        <Text size="sm">“{r.quote}”</Text>
                      </Stack>
                      <Stack direction="horizontal" gap={1.5}>
                        <Button
                          label={r.is_approved ? 'Unapprove' : 'Approve'}
                          size="sm"
                          variant="secondary"
                          icon={<Check size={14} />}
                          onClick={async () => {
                            if (isDemoSession) {
                              const updated = reviews.map((item) =>
                                item.id === r.id ? { ...item, is_approved: !r.is_approved } : item
                              );
                              setReviews(updated);
                              setDemoReviews(updated);
                              return;
                            }
                            if (!db) return;
                            await updateDoc(doc(db, 'reviews', r.id), { is_approved: !r.is_approved });
                            await loadAll();
                          }}
                        />
                        <Button
                          label={r.is_visible ? 'Hide' : 'Show'}
                          size="sm"
                          variant="secondary"
                          icon={r.is_visible ? <EyeOff size={14} /> : <Eye size={14} />}
                          onClick={async () => {
                            if (isDemoSession) {
                              const updated = reviews.map((item) =>
                                item.id === r.id ? { ...item, is_visible: !r.is_visible } : item
                              );
                              setReviews(updated);
                              setDemoReviews(updated);
                              return;
                            }
                            if (!db) return;
                            await updateDoc(doc(db, 'reviews', r.id), { is_visible: !r.is_visible });
                            await loadAll();
                          }}
                        />
                        <Button
                          label="Delete"
                          size="sm"
                          variant="destructive"
                          icon={<Trash2 size={14} />}
                          onClick={async () => {
                            if (!window.confirm(`Delete review by ${r.name}?`)) return;
                            if (isDemoSession) {
                              const updated = reviews.filter((item) => item.id !== r.id);
                              setReviews(updated);
                              setDemoReviews(updated);
                              return;
                            }
                            if (!db) return;
                            await deleteDoc(doc(db, 'reviews', r.id));
                            await loadAll();
                          }}
                        />
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>
          </Card>
        </>
      )}
    </Stack>
  );
}
