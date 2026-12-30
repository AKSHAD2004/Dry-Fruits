import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { ArrowRight, ArrowUpRight, Database, RefreshCw } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { db } from '../../lib/firebase';
import type { EnquiryRow } from '../../lib/supabase';
import { useAuth } from '../AuthContext';
import { DEMO_ENQUIRIES, getDemoEnquiries, isFirestorePermissionError } from '../demoData';
import { getMissingCollections, seedAllFirestoreCollections } from '../seedFirestore';

export function DashboardPage() {
  const { adminProfile, isDemoSession } = useAuth();
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missingCollections, setMissingCollections] = useState<string[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const autoSeededRef = useRef(false);

  useEffect(() => {
    if (isDemoSession) {
      setEnquiries(getDemoEnquiries());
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

    const unsubEnq = onSnapshot(
      collection(db, 'enquiries'),
      (snap) => {
        const rows = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EnquiryRow, 'id'>),
          }))
          .sort((a, b) =>
            String(b.created_at || '').localeCompare(String(a.created_at || ''))
          );
        setEnquiries(rows);
        setError(null);
        setLoading(false);
      },
      (err) => {
        if (isFirestorePermissionError(err)) {
          setError(
            'Missing or insufficient permissions. Deploy firestore.rules or sign in as an active admin.'
          );
        } else {
          setError(err.message || 'Failed to load enquiries.');
        }
        setLoading(false);
      }
    );

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        setOrdersCount(snap.size);
      },
      () => {}
    );

    return () => {
      unsubEnq();
      unsubOrders();
    };
  }, [isDemoSession]);

  const handleSeedCollections = async () => {
    setSeeding(true);
    setError(null);
    setSeedMessage(null);
    try {
      const result = await seedAllFirestoreCollections({
        adminEmail: adminProfile?.email,
        adminName: adminProfile?.full_name,
        adminUid: adminProfile?.uid,
      });
      setMissingCollections([]);
      setSeedMessage(
        result.created.length > 0
          ? `Created in Firestore: ${result.created.join(', ')}.`
          : 'All Firestore collections already exist.'
      );
      if (result.failed.length > 0) {
        setError(
          `Some collections could not be seeded: ${result.failed
            .map((f) => `${f.collection} (${f.error})`)
            .join('; ')}`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to initialize Firestore collections.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const totalCount = enquiries.length;
  const newCount = enquiries.filter((e) => e.status === 'New').length;
  const monthCount = enquiries.filter((e) => e.created_at >= monthStart).length;
  const totalBoxes = enquiries.reduce((sum, e) => sum + (Number(e.boxes) || 0), 0);
  const fulfilledCount = enquiries.filter(
    (e) => e.status === 'Confirmed' || e.status === 'Dispatched'
  ).length;
  const quotedCount = enquiries.filter((e) => e.status === 'Quoted').length;
  const latestTen = enquiries.slice(0, 10);

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Dashboard</Heading>
          <Text type="supporting" color="secondary">
            Welcome back, {adminProfile?.full_name || 'Admin'}
          </Text>
        </Stack>
        <Stack direction="horizontal" gap={2}>
          <Button
            label="Orders"
            variant="secondary"
            size="sm"
            onClick={() => navigate('/admin/orders')}
          />
          <Button
            label="All Enquiries"
            variant="primary"
            size="sm"
            icon={<ArrowRight size={14} />}
            onClick={() => navigate('/admin/enquiries')}
          />
        </Stack>
      </Stack>

      {error && (
        <Banner status="error" title="Could not load dashboard" description={error} />
      )}

      {isDemoSession && (
        <Banner
          status="warning"
          title="Demo Admin Mode (Local Data Only)"
          description="You are currently signed in with Demo Admin, which stores data only in your browser. Log out and sign in with your Firebase owner account (akshad@gmail.com) to sync live data to Firestore."
        />
      )}

      {seedMessage && (
        <Banner
          status="success"
          title="Firestore collections ready"
          description={seedMessage}
          isDismissable
          onDismiss={() => setSeedMessage(null)}
        />
      )}

      {!isDemoSession && !loading && missingCollections.length > 0 && (
        <Stack gap={2}>
          <Banner
            status="warning"
            title="Some Firestore collections are not initialized yet"
            description={`Missing in Firebase Console: ${missingCollections.join(', ')}. Click "Initialize All Collections" below to create them with default data.`}
          />
          <Stack direction="horizontal">
            <Button
              label="Initialize All Collections"
              variant="primary"
              size="sm"
              icon={<Database size={14} />}
              onClick={() => void handleSeedCollections()}
              isLoading={seeding}
            />
          </Stack>
        </Stack>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/enquiries')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  Total Enquiries
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Heading level={2}>{loading ? '—' : totalCount}</Heading>
            </Stack>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/enquiries?status=New')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  New Enquiries
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                <Heading level={2}>{loading ? '—' : newCount}</Heading>
                {!loading && newCount > 0 && (
                  <Badge label={`${newCount} new`} variant="blue" />
                )}
              </Stack>
            </Stack>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/enquiries?period=month')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  This Month
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Heading level={2}>{loading ? '—' : monthCount}</Heading>
            </Stack>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/enquiries?sort=boxes')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  Boxes Requested
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Heading level={2}>{loading ? '—' : totalBoxes.toLocaleString('en-IN')}</Heading>
            </Stack>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/enquiries?status=Fulfilled')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  Confirmed
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                <Heading level={2}>{loading ? '—' : fulfilledCount}</Heading>
                {!loading && quotedCount > 0 && (
                  <Badge label={`${quotedCount} quoted`} variant="yellow" />
                )}
              </Stack>
            </Stack>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/orders')}
          className="w-full text-left cursor-pointer rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <Card padding={4} width="100%">
            <Stack gap={1}>
              <Stack direction="horizontal" justify="between" vAlign="center">
                <Text type="label" size="sm" color="secondary">
                  Live Orders
                </Text>
                <ArrowUpRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
              </Stack>
              <Heading level={2}>{loading ? '—' : ordersCount}</Heading>
            </Stack>
          </Card>
        </button>
      </div>

      <Stack direction="horizontal" gap={2} wrap="wrap">
        <Button
          label="Manage Orders"
          variant="secondary"
          size="sm"
          onClick={() => navigate('/admin/orders')}
        />
        <Button
          label="Update Wholesale Rates"
          variant="secondary"
          size="sm"
          onClick={() => navigate('/admin/rates')}
        />
        <Button
          label="Manage Products"
          variant="secondary"
          size="sm"
          onClick={() => navigate('/admin/products')}
        />
        <Button
          label="Team & Access"
          variant="secondary"
          size="sm"
          onClick={() => navigate('/admin/team')}
        />
      </Stack>

      <Card padding={5}>
        <Stack gap={4}>
          <Stack direction="horizontal" justify="between" vAlign="center">
            <Heading level={3}>Latest 10 Enquiries</Heading>
            <Button
              label="Manage Enquiries"
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin/enquiries')}
            />
          </Stack>

          {loading ? (
            <Stack vAlign="center" hAlign="center" padding={6}>
              <Spinner size="md" />
            </Stack>
          ) : latestTen.length === 0 ? (
            <Text type="supporting" color="secondary">
              No enquiries recorded in Firestore yet. Submit a quote on the public site to test live saving.
            </Text>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                    <th className="py-2 pr-3">Ref</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Boxes</th>
                    <th className="py-2 pr-3">City</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestTen.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => navigate('/admin/enquiries')}
                      className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs">{item.reference_code}</td>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className="py-2.5 pr-3">{item.product}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{item.boxes}</td>
                      <td className="py-2.5 pr-3">{item.city}</td>
                      <td className="py-2.5 pr-3">
                        <Badge
                          label={item.status}
                          variant={
                            item.status === 'New'
                              ? 'blue'
                              : item.status === 'Confirmed' || item.status === 'Dispatched'
                              ? 'green'
                              : item.status === 'Lost'
                              ? 'red'
                              : 'gray'
                          }
                        />
                      </td>
                      <td className="py-2.5 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
