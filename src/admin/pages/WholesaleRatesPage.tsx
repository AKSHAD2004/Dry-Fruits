import { FormEvent, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { Copy, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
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
import { useAuth } from '../AuthContext';
import {
  getDemoRateHistory,
  getDemoRates,
  isFirestorePermissionError,
  ProductRateRow,
  RateHistoryRow,
  setDemoRateHistory,
  setDemoRates,
} from '../demoData';

export function WholesaleRatesPage() {
  const { adminProfile, isDemoSession } = useAuth();
  const [rates, setRates] = useState<ProductRateRow[]>([]);
  const [history, setHistory] = useState<RateHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [draftRates, setDraftRates] = useState<Record<string, string>>({});
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('Grade A');
  const [newRateKg, setNewRateKg] = useState('');
  const [newBoxKg, setNewBoxKg] = useState('15');
  const [newMoq, setNewMoq] = useState('10');
  const [newNotes, setNewNotes] = useState('');

  const syncDrafts = (rows: ProductRateRow[]) => {
    const map: Record<string, string> = {};
    rows.forEach((r) => {
      map[r.id] = String(r.rate_per_kg);
    });
    setDraftRates(map);
  };

  const loadData = async () => {
    if (isDemoSession) {
      const r = getDemoRates();
      setRates(r);
      syncDrafts(r);
      setHistory(getDemoRateHistory());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      const [rSnap, hSnap] = await Promise.all([
        getDocs(query(collection(db, 'product_rates'), orderBy('product_name', 'asc'))),
        getDocs(query(collection(db, 'rate_history'), orderBy('changed_at', 'desc'), limit(20))),
      ]);
      const rRows = rSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ProductRateRow, 'id'>),
      }));
      const hRows = hSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RateHistoryRow, 'id'>),
      }));
      setRates(rRows);
      syncDrafts(rRows);
      setHistory(hRows);
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        const r = getDemoRates();
        setRates(r);
        syncDrafts(r);
        setHistory(getDemoRateHistory());
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load wholesale rates.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [isDemoSession]);

  const handleUpdateRate = async (row: ProductRateRow) => {
    const parsed = Number(draftRates[row.id]);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError(`Enter a valid positive rate/kg for ${row.product_name}.`);
      return;
    }

    const nowIso = new Date().toISOString();
    const changedBy = adminProfile?.full_name || adminProfile?.email || 'Admin';
    const historyEntry: Omit<RateHistoryRow, 'id'> = {
      product_name: row.product_name,
      old_rate_per_kg: row.rate_per_kg,
      new_rate_per_kg: parsed,
      changed_by: changedBy,
      changed_at: nowIso,
    };

    if (isDemoSession) {
      const nextRates = rates.map((r) =>
        r.id === row.id ? { ...r, rate_per_kg: parsed, updated_at: nowIso } : r
      );
      const nextHist = [{ id: `hist-${Date.now()}`, ...historyEntry }, ...history].slice(0, 20);
      setRates(nextRates);
      setDemoRates(nextRates);
      setHistory(nextHist);
      setDemoRateHistory(nextHist);
      setSuccess(`Updated ${row.product_name} to ₹${parsed}/kg.`);
      return;
    }

    if (!db) return;
    setSavingId(row.id);
    setError(null);
    try {
      await setDoc(
        doc(db, 'product_rates', row.id),
        { rate_per_kg: parsed, updated_at: nowIso },
        { merge: true }
      );
      if (parsed !== row.rate_per_kg) {
        await addDoc(collection(db, 'rate_history'), historyEntry);
      }
      await loadData();
      setSuccess(`Updated ${row.product_name} to ₹${parsed}/kg.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update rate.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddRate = async (e: FormEvent) => {
    e.preventDefault();
    const rateKg = Number(newRateKg);
    const boxKg = Number(newBoxKg) || 15;
    const moq = Number(newMoq) || 10;
    if (!newName.trim() || !Number.isFinite(rateKg) || rateKg <= 0) {
      setError('Product name and a positive rate/kg are required.');
      return;
    }

    const id = `rate-${newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const payload: Omit<ProductRateRow, 'id'> = {
      product_name: newName.trim(),
      grade: newGrade.trim() || 'Grade A',
      rate_per_kg: rateKg,
      box_weight_kg: boxKg,
      moq_boxes: moq,
      notes: newNotes.trim(),
      updated_at: new Date().toISOString(),
    };

    if (isDemoSession) {
      const nextRates = [...rates, { id, ...payload }];
      setRates(nextRates);
      setDemoRates(nextRates);
      syncDrafts(nextRates);
      setNewName('');
      setNewRateKg('');
      setNewNotes('');
      setSuccess(`Added ${payload.product_name} wholesale rate.`);
      return;
    }

    if (!db) return;
    setSavingId('new');
    setError(null);
    try {
      await setDoc(doc(db, 'product_rates', id), payload);
      setNewName('');
      setNewRateKg('');
      setNewNotes('');
      await loadData();
      setSuccess(`Added ${payload.product_name} wholesale rate.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add rate.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteRate = async (row: ProductRateRow) => {
    if (!window.confirm(`Delete wholesale rate for "${row.product_name}"?`)) return;
    if (isDemoSession) {
      const nextRates = rates.filter((r) => r.id !== row.id);
      setRates(nextRates);
      setDemoRates(nextRates);
      setSuccess(`Deleted ${row.product_name}.`);
      return;
    }
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'product_rates', row.id));
      await loadData();
      setSuccess(`Deleted ${row.product_name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete rate.');
    }
  };

  const handleCopyRateCard = async () => {
    const lines = [
      '*Balaji Mall — Today’s Wholesale Raisin Rates (Ex-Solapur)*',
      ...rates.map(
        (r) =>
          `• ${r.product_name} (${r.grade}): ₹${r.rate_per_kg}/kg | ₹${(
            r.rate_per_kg * r.box_weight_kg
          ).toLocaleString('en-IN')}/${r.box_weight_kg}kg box (MOQ: ${r.moq_boxes} boxes)`
      ),
      'Contact: +91 84463 10771',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setSuccess('WhatsApp wholesale rate card copied to clipboard.');
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Wholesale Rates</Heading>
          <Text type="supporting" color="secondary">
            Manage daily per-kg & master carton rates, track price history, and copy WhatsApp rate cards.
          </Text>
        </Stack>
        <Stack direction="horizontal" gap={2} wrap="wrap">
          <Button
            label="Copy WhatsApp Rate Card"
            variant="secondary"
            size="sm"
            icon={<Copy size={14} />}
            onClick={() => void handleCopyRateCard()}
            isDisabled={rates.length === 0}
          />
          <Button
            label="Refresh"
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => void loadData()}
            isLoading={loading}
          />
        </Stack>
      </Stack>

      {error && <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />}
      {success && <Banner status="success" title="Success" description={success} isDismissable onDismiss={() => setSuccess(null)} />}

      <Card padding={5}>
        <form onSubmit={handleAddRate}>
          <Stack gap={4}>
            <Heading level={3}>Add Wholesale Rate</Heading>
            <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
              <TextInput label="Variety Name" value={newName} onChange={setNewName} placeholder="e.g., Green Long Raisins" width={220} />
              <TextInput label="Grade" value={newGrade} onChange={setNewGrade} width={140} />
              <TextInput label="Rate (₹/kg)" value={newRateKg} onChange={setNewRateKg} placeholder="265" width={120} />
              <TextInput label="Box (kg)" value={newBoxKg} onChange={setNewBoxKg} width={100} />
              <TextInput label="MOQ (Boxes)" value={newMoq} onChange={setNewMoq} width={110} />
              <TextInput label="Notes" value={newNotes} onChange={setNewNotes} placeholder="Optional terms" width={200} />
              <Button type="submit" label="Add Rate" variant="primary" size="sm" icon={<Plus size={14} />} isLoading={savingId === 'new'} />
            </Stack>
          </Stack>
        </form>
      </Card>

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}>
          <Spinner size="lg" />
        </Stack>
      ) : (
        <Stack gap={3}>
          {rates.map((r) => {
            const boxTotal = Number(draftRates[r.id] || r.rate_per_kg) * r.box_weight_kg;
            return (
              <Card key={r.id} padding={4}>
                <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
                  <Stack gap={1} maxWidth={380}>
                    <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                      <Text weight="semibold">{r.product_name}</Text>
                      <Badge label={r.grade} variant="gray" />
                    </Stack>
                    <Text size="sm" color="secondary">
                      {r.box_weight_kg} kg box ≈ ₹{Number.isFinite(boxTotal) ? boxTotal.toLocaleString('en-IN') : '—'} · MOQ {r.moq_boxes} boxes
                    </Text>
                    {r.notes && (
                      <Text size="xsm" color="secondary">
                        {r.notes}
                      </Text>
                    )}
                  </Stack>

                  <Stack direction="horizontal" gap={2} vAlign="end" wrap="wrap">
                    <TextInput
                      label="Rate ₹/kg"
                      value={draftRates[r.id] ?? String(r.rate_per_kg)}
                      onChange={(val) => setDraftRates((prev) => ({ ...prev, [r.id]: val }))}
                      width={120}
                    />
                    <Button
                      label="Save"
                      variant="primary"
                      size="sm"
                      icon={<Save size={14} />}
                      isLoading={savingId === r.id}
                      onClick={() => void handleUpdateRate(r)}
                    />
                    <Button
                      label="Delete"
                      variant="destructive"
                      size="sm"
                      icon={<Trash2 size={14} />}
                      onClick={() => void handleDeleteRate(r)}
                    />
                  </Stack>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}

      {history.length > 0 && (
        <Card padding={5}>
          <Stack gap={3}>
            <Heading level={3}>Recent Rate Changes</Heading>
            <Stack gap={2}>
              {history.slice(0, 8).map((h) => (
                <Stack key={h.id} direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={2}>
                  <Text size="sm">
                    {h.product_name}: ₹{h.old_rate_per_kg}/kg → ₹{h.new_rate_per_kg}/kg
                  </Text>
                  <Text size="xsm" color="secondary">
                    {h.changed_by} · {new Date(h.changed_at).toLocaleString()}
                  </Text>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
