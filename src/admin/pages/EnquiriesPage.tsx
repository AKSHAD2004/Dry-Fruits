import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { Download, MessageCircle, Phone, RefreshCw, Trash2 } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { db } from '../../lib/firebase';
import { ENQUIRY_STATUSES, EnquiryRow, EnquiryStatus } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import { getDemoEnquiries, setDemoEnquiries } from '../demoData';

export function EnquiriesPage() {
  const { isDemoSession } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const statusParam = searchParams.get('status');
  const periodParam = searchParams.get('period');
  const sortParam = searchParams.get('sort');

  const initialStatus: 'All' | 'Fulfilled' | EnquiryStatus =
    statusParam === 'Fulfilled' ||
    (statusParam && ENQUIRY_STATUSES.includes(statusParam as EnquiryStatus))
      ? (statusParam as 'Fulfilled' | EnquiryStatus)
      : 'All';

  const [statusFilter, setStatusFilter] = useState<'All' | 'Fulfilled' | EnquiryStatus>(
    initialStatus
  );
  const [periodFilter, setPeriodFilter] = useState<'all' | 'month'>(
    periodParam === 'month' ? 'month' : 'all'
  );
  const [sortBy, setSortBy] = useState<'newest' | 'boxes'>(
    sortParam === 'boxes' ? 'boxes' : 'newest'
  );
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const nextStatus: 'All' | 'Fulfilled' | EnquiryStatus =
      statusParam === 'Fulfilled' ||
      (statusParam && ENQUIRY_STATUSES.includes(statusParam as EnquiryStatus))
        ? (statusParam as 'Fulfilled' | EnquiryStatus)
        : 'All';
    setStatusFilter(nextStatus);
    setPeriodFilter(periodParam === 'month' ? 'month' : 'all');
    setSortBy(sortParam === 'boxes' ? 'boxes' : 'newest');
  }, [statusParam, periodParam, sortParam]);

  useEffect(() => {
    if (isDemoSession) {
      setEnquiries(getDemoEnquiries());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) return;
    setLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      collection(db, 'enquiries'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EnquiryRow, 'id'>),
          }))
          .sort((a, b) =>
            String(b.created_at || '').localeCompare(String(a.created_at || ''))
          );
        setEnquiries(list);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Failed to load enquiries.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isDemoSession]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const list = enquiries.filter((item) => {
      if (statusFilter === 'Fulfilled') {
        if (item.status !== 'Confirmed' && item.status !== 'Dispatched') return false;
      } else if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }
      if (periodFilter === 'month' && item.created_at < monthStart) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.product.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.reference_code.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'boxes') {
      return [...list].sort((a, b) => (Number(b.boxes) || 0) - (Number(a.boxes) || 0));
    }
    return list;
  }, [enquiries, search, statusFilter, periodFilter, sortBy]);

  const totalFilteredBoxes = useMemo(
    () => filtered.reduce((sum, item) => sum + (Number(item.boxes) || 0), 0),
    [filtered]
  );

  const updateFilters = (
    nextStatus: 'All' | 'Fulfilled' | EnquiryStatus,
    nextPeriod: 'all' | 'month',
    nextSort: 'newest' | 'boxes'
  ) => {
    setStatusFilter(nextStatus);
    setPeriodFilter(nextPeriod);
    setSortBy(nextSort);
    const params = new URLSearchParams();
    if (nextStatus !== 'All') params.set('status', nextStatus);
    if (nextPeriod === 'month') params.set('period', 'month');
    if (nextSort === 'boxes') params.set('sort', 'boxes');
    setSearchParams(params, { replace: true });
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    if (isDemoSession) {
      const updated = enquiries.map((e) =>
        e.id === id ? { ...e, status: nextStatus, updated_at: new Date().toISOString() } : e
      );
      setEnquiries(updated);
      setDemoEnquiries(updated);
      setSuccess(`Status updated to ${nextStatus}.`);
      return;
    }
    if (!db) return;
    setSavingId(id);
    setError(null);
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status: nextStatus,
        updated_at: new Date().toISOString(),
      });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e))
      );
      setSuccess(`Status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    if (isDemoSession) {
      const updated = enquiries.map((e) =>
        e.id === id ? { ...e, notes: notesDraft, updated_at: new Date().toISOString() } : e
      );
      setEnquiries(updated);
      setDemoEnquiries(updated);
      setEditingNotesId(null);
      setSuccess('Notes saved.');
      return;
    }
    if (!db) return;
    setSavingId(id);
    setError(null);
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        notes: notesDraft,
        updated_at: new Date().toISOString(),
      });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, notes: notesDraft } : e))
      );
      setEditingNotesId(null);
      setSuccess('Notes saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save notes.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: EnquiryRow) => {
    if (!window.confirm(`Delete enquiry ${item.reference_code} from ${item.name}?`)) {
      return;
    }
    if (isDemoSession) {
      const updated = enquiries.filter((e) => e.id !== item.id);
      setEnquiries(updated);
      setDemoEnquiries(updated);
      setSuccess(`Deleted ${item.reference_code}.`);
      return;
    }
    if (!db) return;
    setSavingId(item.id);
    setError(null);
    try {
      await deleteDoc(doc(db, 'enquiries', item.id));
      setEnquiries((prev) => prev.filter((e) => e.id !== item.id));
      setSuccess(`Deleted ${item.reference_code}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Reference', 'Name', 'Phone', 'Product', 'Boxes', 'City', 'Status', 'Notes', 'Created At'];
    const rows = filtered.map((e) => [
      e.reference_code,
      e.name,
      e.phone,
      e.product,
      String(e.boxes),
      e.city,
      e.status,
      e.notes || '',
      e.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balaji-mall-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Enquiries</Heading>
          <Text type="supporting" color="secondary">
            Manage live wholesale enquiries ({filtered.length} shown ·{' '}
            {totalFilteredBoxes.toLocaleString('en-IN')} boxes).
          </Text>
        </Stack>
        <Stack direction="horizontal" gap={2} wrap="wrap">
          <Button
            label="Export CSV"
            variant="secondary"
            size="sm"
            icon={<Download size={14} />}
            onClick={handleExportCsv}
            isDisabled={filtered.length === 0}
          />
          <Button
            label="Live Sync"
            variant="primary"
            size="sm"
            icon={<RefreshCw size={14} />}
            isDisabled
          />
        </Stack>
      </Stack>

      {error && (
        <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />
      )}
      {success && (
        <Banner status="success" title="Saved" description={success} isDismissable onDismiss={() => setSuccess(null)} />
      )}

      <Card padding={4}>
        <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
          <TextInput
            type="search"
            label="Search enquiries"
            value={search}
            onChange={setSearch}
            placeholder="Name, phone, product, city, or BM-ref"
            hasClear
            width={300}
          />
          <Stack gap={1}>
            <label htmlFor="status-filter" className="text-xs font-medium text-gray-700">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) =>
                updateFilters(
                  e.target.value as 'All' | 'Fulfilled' | EnquiryStatus,
                  periodFilter,
                  sortBy
                )
              }
              className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
            >
              <option value="All">All statuses</option>
              <option value="Fulfilled">Confirmed &amp; Dispatched</option>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Stack>
          <Stack gap={1}>
            <label htmlFor="period-filter" className="text-xs font-medium text-gray-700">
              Time period
            </label>
            <select
              id="period-filter"
              value={periodFilter}
              onChange={(e) =>
                updateFilters(statusFilter, e.target.value as 'all' | 'month', sortBy)
              }
              className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
            >
              <option value="all">All time</option>
              <option value="month">This month</option>
            </select>
          </Stack>
          <Stack gap={1}>
            <label htmlFor="sort-filter" className="text-xs font-medium text-gray-700">
              Sort by
            </label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) =>
                updateFilters(statusFilter, periodFilter, e.target.value as 'newest' | 'boxes')
              }
              className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="boxes">Highest boxes</option>
            </select>
          </Stack>
          {(search || statusFilter !== 'All' || periodFilter !== 'all' || sortBy !== 'newest') && (
            <Button
              label="Reset filters"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                updateFilters('All', 'all', 'newest');
              }}
            />
          )}
        </Stack>
      </Card>

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}>
          <Spinner size="lg" />
        </Stack>
      ) : filtered.length === 0 ? (
        <Card padding={6}>
          <Text color="secondary">No matching enquiries found.</Text>
        </Card>
      ) : (
        <Stack gap={3}>
          {filtered.map((item) => {
            const cleanPhone = item.phone.replace(/[^\d+]/g, '');
            const waPhone = item.phone.replace(/\D/g, '');
            return (
              <Card key={item.id} padding={4}>
                <Stack gap={3}>
                  <Stack direction="horizontal" justify="between" vAlign="start" wrap="wrap" gap={3}>
                    <Stack gap={1}>
                      <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                        <Text weight="semibold">{item.name}</Text>
                        <Badge label={item.reference_code} variant="gray" />
                        <Badge
                          label={item.status}
                          variant={
                            item.status === 'New'
                              ? 'blue'
                              : item.status === 'Confirmed' || item.status === 'Dispatched'
                              ? 'green'
                              : item.status === 'Lost'
                              ? 'red'
                              : 'yellow'
                          }
                        />
                      </Stack>
                      <Text size="sm" color="secondary">
                        {item.product} · {item.boxes} boxes (15 kg) · {item.city} · {item.phone}
                      </Text>
                    </Stack>

                    <Stack direction="horizontal" gap={2} wrap="wrap" vAlign="center">
                      <select
                        aria-label={`Status for ${item.name}`}
                        value={item.status}
                        disabled={savingId === item.id}
                        onChange={(e) =>
                          void handleStatusChange(item.id, e.target.value as EnquiryStatus)
                        }
                        className="h-8 px-2.5 rounded-md border border-gray-300 bg-white text-xs font-medium"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <Button
                        label="Call"
                        variant="secondary"
                        size="sm"
                        icon={<Phone size={14} />}
                        href={`tel:${cleanPhone}`}
                      />
                      <Button
                        label="WhatsApp"
                        variant="secondary"
                        size="sm"
                        icon={<MessageCircle size={14} />}
                        href={`https://wa.me/${waPhone.length === 10 ? `91${waPhone}` : waPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                      <Button
                        label="Delete"
                        variant="destructive"
                        size="sm"
                        icon={<Trash2 size={14} />}
                        isLoading={savingId === item.id}
                        onClick={() => void handleDelete(item)}
                      />
                    </Stack>
                  </Stack>

                  {editingNotesId === item.id ? (
                    <Stack gap={2}>
                      <textarea
                        rows={2}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add internal notes (quoted rate, follow-up, transport)..."
                        className="w-full p-2.5 rounded-md border border-gray-300 text-sm"
                      />
                      <Stack direction="horizontal" gap={2}>
                        <Button
                          label="Save notes"
                          variant="primary"
                          size="sm"
                          isLoading={savingId === item.id}
                          onClick={() => void handleSaveNotes(item.id)}
                        />
                        <Button
                          label="Cancel"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingNotesId(null)}
                        />
                      </Stack>
                    </Stack>
                  ) : (
                    <Stack direction="horizontal" justify="between" vAlign="center" gap={2}>
                      <Text size="sm" color="secondary">
                        {item.notes ? `Notes: ${item.notes}` : 'No notes yet.'}
                      </Text>
                      <Button
                        label={item.notes ? 'Edit notes' : 'Add notes'}
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingNotesId(item.id);
                          setNotesDraft(item.notes || '');
                        }}
                      />
                    </Stack>
                  )}
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
