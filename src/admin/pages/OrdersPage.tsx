import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Download,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PRODUCTS } from '../../data/balajiData';
import { db } from '../../lib/firebase';
import { ORDER_STATUSES, OrderRow, OrderStatus } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import { getDemoOrders, setDemoOrders } from '../demoData';

const STATUS_BADGE_VARIANT: Record<
  OrderStatus,
  'blue' | 'yellow' | 'purple' | 'cyan' | 'green' | 'red'
> = {
  Pending: 'blue',
  Confirmed: 'yellow',
  Packed: 'purple',
  Dispatched: 'cyan',
  Delivered: 'green',
  Cancelled: 'red',
};

export function OrdersPage() {
  const { isDemoSession } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create order form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [product, setProduct] = useState(PRODUCTS[0]?.name.en || 'Green Raisins');
  const [packSize, setPackSize] = useState('15 kg Master Carton');
  const [boxes, setBoxes] = useState('20');
  const [ratePerKg, setRatePerKg] = useState('260');
  const [lrNumber, setLrNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  // Inline LR / Notes editor
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lrDraft, setLrDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadOrders = async () => {
    if (isDemoSession) {
      setOrders(getDemoOrders());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) {
      setError('Firestore is not configured.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('created_at', 'desc'))
      );
      setOrders(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRow, 'id'>),
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, [isDemoSession]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.order_number.toLowerCase().includes(q) ||
        item.customer_name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.product.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.lr_number.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const stats = useMemo(() => {
    const total = orders.length;
    const active = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Packed'
    ).length;
    const dispatched = orders.filter(
      (o) => o.status === 'Dispatched' || o.status === 'Delivered'
    ).length;
    const totalValue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    return { total, active, dispatched, totalValue };
  }, [orders]);

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      setError('Customer name and phone are required.');
      return;
    }

    const boxCount = Math.max(1, Number(boxes) || 1);
    const rate = Math.max(0, Number(ratePerKg) || 0);
    const totalAmount = boxCount * 15 * rate;
    const nowIso = new Date().toISOString();
    const orderNumber = `ORD-${Date.now().toString().slice(-4)}`;

    const payload: Omit<OrderRow, 'id'> = {
      order_number: orderNumber,
      customer_name: customerName.trim(),
      phone: phone.trim(),
      city: city.trim() || 'Solapur',
      product: product.trim(),
      pack_size: packSize.trim() || '15 kg Master Carton',
      boxes: boxCount,
      rate_per_kg: rate,
      total_amount: totalAmount,
      status: 'Pending',
      lr_number: lrNumber.trim(),
      notes: notes.trim(),
      created_at: nowIso,
      updated_at: nowIso,
    };

    if (isDemoSession) {
      const next: OrderRow[] = [{ id: `demo-ord-${Date.now()}`, ...payload }, ...orders];
      setOrders(next);
      setDemoOrders(next);
      setShowCreateForm(false);
      setCustomerName('');
      setPhone('');
      setCity('');
      setLrNumber('');
      setNotes('');
      setSuccess(`Order ${orderNumber} created.`);
      return;
    }

    if (!db) return;
    setCreating(true);
    setError(null);
    try {
      const docRef = await addDoc(collection(db, 'orders'), {
        ...payload,
        server_created_at: serverTimestamp(),
      });
      setOrders((prev) => [{ id: docRef.id, ...payload }, ...prev]);
      setShowCreateForm(false);
      setCustomerName('');
      setPhone('');
      setCity('');
      setLrNumber('');
      setNotes('');
      setSuccess(`Order ${orderNumber} created in Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order.');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: OrderStatus) => {
    const nowIso = new Date().toISOString();
    if (isDemoSession) {
      const updated = orders.map((o) =>
        o.id === id ? { ...o, status: nextStatus, updated_at: nowIso } : o
      );
      setOrders(updated);
      setDemoOrders(updated);
      setSuccess(`Order status updated to ${nextStatus}.`);
      return;
    }
    if (!db) return;
    setSavingId(id);
    setError(null);
    try {
      await updateDoc(doc(db, 'orders', id), {
        status: nextStatus,
        updated_at: nowIso,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: nextStatus, updated_at: nowIso } : o))
      );
      setSuccess(`Order status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveDetails = async (id: string) => {
    const nowIso = new Date().toISOString();
    if (isDemoSession) {
      const updated = orders.map((o) =>
        o.id === id
          ? { ...o, lr_number: lrDraft.trim(), notes: notesDraft.trim(), updated_at: nowIso }
          : o
      );
      setOrders(updated);
      setDemoOrders(updated);
      setEditingId(null);
      setSuccess('Order dispatch details saved.');
      return;
    }
    if (!db) return;
    setSavingId(id);
    setError(null);
    try {
      await updateDoc(doc(db, 'orders', id), {
        lr_number: lrDraft.trim(),
        notes: notesDraft.trim(),
        updated_at: nowIso,
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, lr_number: lrDraft.trim(), notes: notesDraft.trim(), updated_at: nowIso }
            : o
        )
      );
      setEditingId(null);
      setSuccess('Order dispatch details saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save order details.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: OrderRow) => {
    if (!window.confirm(`Delete order ${item.order_number} for ${item.customer_name}?`)) {
      return;
    }
    if (isDemoSession) {
      const updated = orders.filter((o) => o.id !== item.id);
      setOrders(updated);
      setDemoOrders(updated);
      setSuccess(`Deleted order ${item.order_number}.`);
      return;
    }
    if (!db) return;
    setSavingId(item.id);
    setError(null);
    try {
      await deleteDoc(doc(db, 'orders', item.id));
      setOrders((prev) => prev.filter((o) => o.id !== item.id));
      setSuccess(`Deleted order ${item.order_number}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete order.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Order #',
      'Customer',
      'Phone',
      'City',
      'Product',
      'Pack Size',
      'Boxes',
      'Rate/kg',
      'Total (INR)',
      'Status',
      'LR Number',
      'Notes',
      'Created At',
    ];
    const rows = filtered.map((o) => [
      o.order_number,
      o.customer_name,
      o.phone,
      o.city,
      o.product,
      o.pack_size,
      String(o.boxes),
      String(o.rate_per_kg),
      String(o.total_amount),
      o.status,
      o.lr_number || '',
      o.notes || '',
      o.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balaji-mall-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Orders</Heading>
          <Text type="supporting" color="secondary">
            Track confirmed wholesale orders, LR dispatch numbers, and deliveries ({filtered.length} shown).
          </Text>
        </Stack>
        <Stack direction="horizontal" gap={2} wrap="wrap">
          <Button
            label={showCreateForm ? 'Cancel' : 'New Order'}
            variant={showCreateForm ? 'secondary' : 'primary'}
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => setShowCreateForm((prev) => !prev)}
          />
          <Button
            label="Export CSV"
            variant="secondary"
            size="sm"
            icon={<Download size={14} />}
            onClick={handleExportCsv}
            isDisabled={filtered.length === 0}
          />
          <Button
            label="Refresh"
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => void loadOrders()}
            isLoading={loading}
          />
        </Stack>
      </Stack>

      {error && (
        <Banner
          status="error"
          title="Error"
          description={error}
          isDismissable
          onDismiss={() => setError(null)}
        />
      )}
      {success && (
        <Banner
          status="success"
          title="Saved"
          description={success}
          isDismissable
          onDismiss={() => setSuccess(null)}
        />
      )}

      <Stack direction="horizontal" gap={4} wrap="wrap">
        <Card padding={4} width="100%" maxWidth={200}>
          <Stack gap={1}>
            <Text type="label" size="sm" color="secondary">
              Total Orders
            </Text>
            <Heading level={2}>{loading ? '—' : stats.total}</Heading>
          </Stack>
        </Card>
        <Card padding={4} width="100%" maxWidth={200}>
          <Stack gap={1}>
            <Text type="label" size="sm" color="secondary">
              Active / In Progress
            </Text>
            <Heading level={2}>{loading ? '—' : stats.active}</Heading>
          </Stack>
        </Card>
        <Card padding={4} width="100%" maxWidth={200}>
          <Stack gap={1}>
            <Text type="label" size="sm" color="secondary">
              Dispatched / Delivered
            </Text>
            <Heading level={2}>{loading ? '—' : stats.dispatched}</Heading>
          </Stack>
        </Card>
        <Card padding={4} width="100%" maxWidth={240}>
          <Stack gap={1}>
            <Text type="label" size="sm" color="secondary">
              Order Value
            </Text>
            <Heading level={2}>
              {loading ? '—' : `₹${stats.totalValue.toLocaleString('en-IN')}`}
            </Heading>
          </Stack>
        </Card>
      </Stack>

      {showCreateForm && (
        <Card padding={5}>
          <form onSubmit={(e) => void handleCreateOrder(e)}>
            <Stack gap={4}>
              <Heading level={3}>Create Wholesale Order</Heading>
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput
                  label="Customer / Business Name"
                  value={customerName}
                  onChange={setCustomerName}
                  placeholder="e.g., Sharma Dry Fruits"
                  width={260}
                />
                <TextInput
                  label="Phone / WhatsApp"
                  value={phone}
                  onChange={setPhone}
                  placeholder="+91 98XXX XXXXX"
                  width={200}
                />
                <TextInput
                  label="Delivery City"
                  value={city}
                  onChange={setCity}
                  placeholder="Pune, Maharashtra"
                  width={200}
                />
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                <Stack gap={1}>
                  <label htmlFor="order-product" className="text-xs font-medium text-gray-700">
                    Raisin Variety
                  </label>
                  <select
                    id="order-product"
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name.en}>
                        {p.name.en}
                      </option>
                    ))}
                  </select>
                </Stack>
                <TextInput
                  label="Pack Size"
                  value={packSize}
                  onChange={setPackSize}
                  width={180}
                />
                <TextInput
                  label="Boxes (15 kg)"
                  value={boxes}
                  onChange={setBoxes}
                  width={110}
                />
                <TextInput
                  label="Rate (₹/kg)"
                  value={ratePerKg}
                  onChange={setRatePerKg}
                  width={120}
                />
                <TextInput
                  label="LR / Tracking #"
                  value={lrNumber}
                  onChange={setLrNumber}
                  placeholder="Optional"
                  width={160}
                />
              </Stack>
              <TextInput
                label="Dispatch Notes"
                value={notes}
                onChange={setNotes}
                placeholder="Transport carrier, payment terms, or packaging instructions"
              />
              <Stack direction="horizontal" gap={2}>
                <Button
                  type="submit"
                  label="Save Order"
                  variant="primary"
                  size="sm"
                  isLoading={creating}
                />
                <Button
                  label="Cancel"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreateForm(false)}
                />
              </Stack>
            </Stack>
          </form>
        </Card>
      )}

      <Card padding={4}>
        <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
          <TextInput
            type="search"
            label="Search orders"
            value={search}
            onChange={setSearch}
            placeholder="Order #, customer, phone, city, or LR #"
            hasClear
            width={300}
          />
          <Stack gap={1}>
            <label htmlFor="order-status-filter" className="text-xs font-medium text-gray-700">
              Filter by status
            </label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
              className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm"
            >
              <option value="All">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Stack>
        </Stack>
      </Card>

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}>
          <Spinner size="lg" />
        </Stack>
      ) : filtered.length === 0 ? (
        <Card padding={6}>
          <Text type="supporting" color="secondary">
            No orders match the current filter. Click "New Order" to add one.
          </Text>
        </Card>
      ) : (
        <Stack gap={3}>
          {filtered.map((item) => {
            const cleanPhone = item.phone.replace(/[^\d]/g, '');
            const waText = encodeURIComponent(
              `Hello ${item.customer_name}, update on your Balaji Mall order ${item.order_number} (${item.product}, ${item.boxes} boxes): Status is ${item.status}${item.lr_number ? `, LR #${item.lr_number}` : ''}.`
            );
            const isEditing = editingId === item.id;

            return (
              <Card key={item.id} padding={5}>
                <Stack gap={3}>
                  <Stack
                    direction="horizontal"
                    justify="between"
                    vAlign="start"
                    wrap="wrap"
                    gap={3}
                  >
                    <Stack gap={1}>
                      <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                        <Text type="body" weight="bold">
                          {item.customer_name}
                        </Text>
                        <Badge label={item.order_number} variant="gray" />
                        <Badge
                          label={item.status}
                          variant={STATUS_BADGE_VARIANT[item.status]}
                        />
                        {item.lr_number && (
                          <Badge label={`LR: ${item.lr_number}`} variant="cyan" />
                        )}
                      </Stack>
                      <Text type="supporting" size="sm" color="secondary">
                        {item.product} · {item.boxes} boxes ({item.pack_size}) · ₹
                        {Number(item.rate_per_kg).toLocaleString('en-IN')}/kg · Total ₹
                        {Number(item.total_amount).toLocaleString('en-IN')} · {item.city}
                      </Text>
                      <Text type="supporting" size="xsm" color="secondary">
                        {new Date(item.created_at).toLocaleString('en-IN')}
                      </Text>
                    </Stack>

                    <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                      <select
                        aria-label={`Order status for ${item.order_number}`}
                        value={item.status}
                        disabled={savingId === item.id}
                        onChange={(e) =>
                          void handleStatusChange(item.id, e.target.value as OrderStatus)
                        }
                        className="h-9 px-2.5 rounded-md border border-gray-300 bg-white text-sm"
                      >
                        {ORDER_STATUSES.map((s) => (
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
                        onClick={() => window.open(`tel:${item.phone}`, '_self')}
                      />
                      <Button
                        label="WhatsApp"
                        variant="secondary"
                        size="sm"
                        icon={<MessageCircle size={14} />}
                        onClick={() =>
                          window.open(
                            `https://wa.me/${cleanPhone}?text=${waText}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      />
                      <Button
                        label="Delete"
                        variant="destructive"
                        size="sm"
                        icon={<Trash2 size={14} />}
                        onClick={() => void handleDelete(item)}
                        isDisabled={savingId === item.id}
                      />
                    </Stack>
                  </Stack>

                  {isEditing ? (
                    <Stack direction="horizontal" gap={2} vAlign="end" wrap="wrap">
                      <TextInput
                        label="LR / Transport Number"
                        value={lrDraft}
                        onChange={setLrDraft}
                        placeholder="e.g., VRL-992841"
                        width={200}
                      />
                      <TextInput
                        label="Dispatch Notes"
                        value={notesDraft}
                        onChange={setNotesDraft}
                        placeholder="Carrier or delivery note"
                        width={320}
                      />
                      <Button
                        label="Save"
                        variant="primary"
                        size="sm"
                        onClick={() => void handleSaveDetails(item.id)}
                        isLoading={savingId === item.id}
                      />
                      <Button
                        label="Cancel"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      />
                    </Stack>
                  ) : (
                    <Stack direction="horizontal" justify="between" vAlign="center" gap={2}>
                      <Text type="supporting" size="sm" color="secondary">
                        {item.notes ? `Notes: ${item.notes}` : 'No dispatch notes'}
                      </Text>
                      <Button
                        label={item.lr_number || item.notes ? 'Edit LR / Notes' : 'Add LR / Notes'}
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(item.id);
                          setLrDraft(item.lr_number || '');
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
