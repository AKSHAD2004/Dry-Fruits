import { FormEvent, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Plus, RefreshCw, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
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
  AuthorizedAdminRow,
  DemoAdminProfileRow,
  getDemoAdminProfiles,
  getDemoAuthorizedAdmins,
  isFirestorePermissionError,
  setDemoAdminProfiles,
  setDemoAuthorizedAdmins,
} from '../demoData';

export function TeamPage() {
  const { adminProfile, isDemoSession } = useAuth();
  const [profiles, setProfiles] = useState<DemoAdminProfileRow[]>([]);
  const [allowlist, setAllowlist] = useState<AuthorizedAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'staff' | 'owner'>('staff');

  const isOwner = adminProfile?.role !== 'staff';

  const loadTeam = async () => {
    if (isDemoSession) {
      setProfiles(getDemoAdminProfiles());
      setAllowlist(getDemoAuthorizedAdmins());
      setError(null);
      setLoading(false);
      return;
    }
    if (!db) return;
    setLoading(true);
    setError(null);
    try {
      const [pSnap, aSnap] = await Promise.all([
        getDocs(collection(db, 'admin_profiles')),
        getDocs(collection(db, 'authorized_admins')),
      ]);
      setProfiles(
        pSnap.docs.map((d) => ({
          id: d.id,
          uid: d.id,
          email: String(d.data().email || ''),
          full_name: String(d.data().full_name || 'Admin'),
          role: d.data().role === 'staff' ? 'staff' : 'owner',
          is_active: Boolean(d.data().is_active),
        }))
      );
      setAllowlist(
        aSnap.docs.map((d) => ({
          id: d.id,
          role: d.data().role === 'staff' ? 'staff' : 'owner',
          full_name: typeof d.data().full_name === 'string' ? d.data().full_name : undefined,
          is_active: d.data().is_active !== false,
        }))
      );
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        setProfiles(getDemoAdminProfiles());
        setAllowlist(getDemoAuthorizedAdmins());
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load team access.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTeam();
  }, [isDemoSession]);

  const handleToggleActive = async (member: DemoAdminProfileRow) => {
    if (member.id === adminProfile?.id) {
      setError('You cannot disable your own active session.');
      return;
    }
    const nextActive = !member.is_active;
    if (isDemoSession) {
      const updated = profiles.map((p) =>
        p.id === member.id ? { ...p, is_active: nextActive } : p
      );
      setProfiles(updated);
      setDemoAdminProfiles(updated);
      setSuccess(`${member.email} marked ${nextActive ? 'active' : 'disabled'}.`);
      return;
    }
    if (!db) return;
    try {
      await updateDoc(doc(db, 'admin_profiles', member.id), { is_active: nextActive });
      await loadTeam();
      setSuccess(`${member.email} marked ${nextActive ? 'active' : 'disabled'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account status.');
    }
  };

  const handleAuthorizeMember = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed) {
      setError('Enter a Firebase UID or email address to authorize.');
      return;
    }
    const docId = trimmed.includes('@') ? trimmed.toLowerCase() : trimmed;
    const entry: AuthorizedAdminRow = {
      id: docId,
      role,
      full_name: fullName.trim() || undefined,
      is_active: true,
      added_at: new Date().toISOString(),
    };

    if (isDemoSession) {
      const updated = [...allowlist.filter((a) => a.id !== docId), entry];
      setAllowlist(updated);
      setDemoAuthorizedAdmins(updated);
      setIdentifier('');
      setFullName('');
      setSuccess(`Authorized ${docId} (${role}) for first-time admin login.`);
      return;
    }
    if (!db) return;
    try {
      await setDoc(doc(db, 'authorized_admins', docId), {
        role,
        full_name: fullName.trim() || null,
        is_active: true,
        added_at: new Date().toISOString(),
      });
      setIdentifier('');
      setFullName('');
      await loadTeam();
      setSuccess(`Authorized ${docId} (${role}) for first-time admin login.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to authorize member.');
    }
  };

  const handleRemoveAllowlist = async (id: string) => {
    if (!window.confirm(`Remove "${id}" from authorized_admins?`)) return;
    if (isDemoSession) {
      const updated = allowlist.filter((a) => a.id !== id);
      setAllowlist(updated);
      setDemoAuthorizedAdmins(updated);
      setSuccess(`Removed ${id} from pre-authorized list.`);
      return;
    }
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'authorized_admins', id));
      await loadTeam();
      setSuccess(`Removed ${id} from pre-authorized list.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove authorization.');
    }
  };

  return (
    <Stack gap={5}>
      <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
        <Stack gap={1}>
          <Heading level={1}>Team & Access</Heading>
          <Text type="supporting" color="secondary">
            Manage active admin/staff accounts and pre-authorize new team members.
          </Text>
        </Stack>
        <Button
          label="Refresh"
          variant="secondary"
          size="sm"
          icon={<RefreshCw size={14} />}
          onClick={() => void loadTeam()}
          isLoading={loading}
        />
      </Stack>

      {error && <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />}
      {success && <Banner status="success" title="Updated" description={success} isDismissable onDismiss={() => setSuccess(null)} />}

      {isOwner && (
        <Card padding={5}>
          <form onSubmit={handleAuthorizeMember}>
            <Stack gap={4}>
              <Heading level={3}>Pre-Authorize Admin / Staff</Heading>
              <Text size="sm" color="secondary">
                Users listed here can sign in with Firebase Authentication and auto-initialize their own profile.
              </Text>
              <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                <TextInput
                  label="Email or Firebase UID"
                  value={identifier}
                  onChange={setIdentifier}
                  placeholder="staff@balajimall.com"
                  width={260}
                />
                <TextInput
                  label="Full Name (optional)"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="e.g., Ramesh Kumar"
                  width={200}
                />
                <Button
                  type="button"
                  label={`Role: ${role}`}
                  variant="secondary"
                  size="sm"
                  onClick={() => setRole((r) => (r === 'staff' ? 'owner' : 'staff'))}
                />
                <Button type="submit" label="Authorize" variant="primary" size="sm" icon={<Plus size={14} />} />
              </Stack>
            </Stack>
          </form>
        </Card>
      )}

      {loading ? (
        <Stack vAlign="center" hAlign="center" padding={8}>
          <Spinner size="lg" />
        </Stack>
      ) : (
        <Stack gap={4}>
          <Card padding={5}>
            <Stack gap={3}>
              <Heading level={3}>Admin Profiles</Heading>
              {profiles.map((m) => (
                <Card key={m.id} padding={3}>
                  <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={3}>
                    <Stack gap={0.5}>
                      <Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
                        <Text weight="semibold">{m.full_name}</Text>
                        <Badge label={m.role} variant={m.role === 'owner' ? 'green' : 'gray'} />
                        <Badge label={m.is_active ? 'Active' : 'Disabled'} variant={m.is_active ? 'green' : 'red'} />
                      </Stack>
                      <Text size="sm" color="secondary">
                        {m.email} · UID: {m.uid}
                      </Text>
                    </Stack>
                    {isOwner && m.id !== adminProfile?.id && (
                      <Button
                        label={m.is_active ? 'Disable' : 'Activate'}
                        variant={m.is_active ? 'destructive' : 'secondary'}
                        size="sm"
                        icon={m.is_active ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                        onClick={() => void handleToggleActive(m)}
                      />
                    )}
                  </Stack>
                </Card>
              ))}
            </Stack>
          </Card>

          <Card padding={5}>
            <Stack gap={3}>
              <Heading level={3}>Pre-Authorized Allowlist</Heading>
              {allowlist.length === 0 ? (
                <Text size="sm" color="secondary">
                  No additional pre-authorized emails or UIDs configured.
                </Text>
              ) : (
                allowlist.map((a) => (
                  <Stack key={a.id} direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={2}>
                    <Stack direction="horizontal" gap={2} vAlign="center">
                      <Text size="sm" weight="semibold">{a.id}</Text>
                      <Badge label={a.role} variant="gray" />
                      {a.full_name && <Text size="sm" color="secondary">{a.full_name}</Text>}
                    </Stack>
                    {isOwner && (
                      <Button
                        label="Remove"
                        variant="destructive"
                        size="sm"
                        icon={<Trash2 size={14} />}
                        onClick={() => void handleRemoveAllowlist(a.id)}
                      />
                    )}
                  </Stack>
                ))
              )}
            </Stack>
          </Card>
        </Stack>
      )}
    </Stack>
  );
}
