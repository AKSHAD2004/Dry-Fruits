import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { KeyRound, Save, Upload } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { IMAGES, UI_COPY } from '../../data/balajiData';
import { db, uploadSiteMedia } from '../../lib/firebase';
import { useAuth } from '../AuthContext';
import { getDemoSettings, setDemoSettings } from '../demoData';

export function SettingsPage() {
  const { adminProfile, isDemoSession, updateAdminCredentials } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [adminEmail, setAdminEmail] = useState(adminProfile?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [phones, setPhones] = useState('+91 84463 10771, +91 84463 09771, +91 96073 10771');
  const [whatsappNumber, setWhatsappNumber] = useState('918446310771');
  const [email, setEmail] = useState('balajimall016@gmail.com');
  const [address, setAddress] = useState('Om Garjana Chowk, Saiful, Solapur, Maharashtra 413004');
  const [heroTitle, setHeroTitle] = useState(UI_COPY.en.heroSlides[0].title);
  const [heroSubtitle, setHeroSubtitle] = useState(UI_COPY.en.heroSlides[0].subtitle);
  const [aboutTitle, setAboutTitle] = useState(UI_COPY.en.aboutTitle);
  const [aboutP1, setAboutP1] = useState(UI_COPY.en.aboutP1);
  const [founderName, setFounderName] = useState('Tukaram Survase');
  const [founderBadge, setFounderBadge] = useState(UI_COPY.en.founderBadge);
  const [trustedSeal, setTrustedSeal] = useState(UI_COPY.en.trustedSeal);
  const [founderP1, setFounderP1] = useState(UI_COPY.en.founderP1);
  const [founderP2, setFounderP2] = useState(UI_COPY.en.founderP2);
  const [founderImageUrl, setFounderImageUrl] = useState(IMAGES.founder);
  const [uploadingFounder, setUploadingFounder] = useState(false);

  useEffect(() => {
    if (isDemoSession) {
      const saved = getDemoSettings();
      if (saved) {
        setPhones(saved.phones);
        setWhatsappNumber(saved.whatsappNumber);
        setEmail(saved.email);
        setAddress(saved.address);
        setHeroTitle(saved.heroTitle);
        setHeroSubtitle(saved.heroSubtitle);
        setAboutTitle(saved.aboutTitle);
        setAboutP1(saved.aboutP1);
        setFounderName(saved.founderName);
        setFounderP1(saved.founderP1);
      }
      setLoading(false);
      return;
    }
    if (!db) {
      setLoading(false);
      return;
    }
    getDoc(doc(db, 'site_settings', 'general'))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (d.phones) setPhones(Array.isArray(d.phones) ? d.phones.join(', ') : d.phones);
          if (d.whatsappNumber) setWhatsappNumber(d.whatsappNumber);
          if (d.email) setEmail(d.email);
          if (d.address) setAddress(d.address);
          if (d.heroTitle) setHeroTitle(d.heroTitle);
          if (d.heroSubtitle) setHeroSubtitle(d.heroSubtitle);
          if (d.aboutTitle) setAboutTitle(d.aboutTitle);
          if (d.aboutP1) setAboutP1(d.aboutP1);
          if (d.founderName) setFounderName(d.founderName);
          if (d.founderBadge) setFounderBadge(d.founderBadge);
          if (d.trustedSeal) setTrustedSeal(d.trustedSeal);
          if (d.founderP1) setFounderP1(d.founderP1);
          if (d.founderP2) setFounderP2(d.founderP2);
          if (d.founderImageUrl) setFounderImageUrl(d.founderImageUrl);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (isDemoSession) {
      setDemoSettings({
        phones,
        whatsappNumber: whatsappNumber.trim(),
        email: email.trim(),
        address: address.trim(),
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
        aboutTitle: aboutTitle.trim(),
        aboutP1: aboutP1.trim(),
        founderName: founderName.trim(),
        founderP1: founderP1.trim(),
      });
      setError(null);
      setSuccess('Website settings saved in demo session.');
      return;
    }
    if (!db) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await setDoc(
        doc(db, 'site_settings', 'general'),
        {
          phones: phones.split(',').map((s) => s.trim()).filter(Boolean),
          whatsappNumber: whatsappNumber.trim(),
          email: email.trim(),
          address: address.trim(),
          heroTitle: heroTitle.trim(),
          heroSubtitle: heroSubtitle.trim(),
          aboutTitle: aboutTitle.trim(),
          aboutP1: aboutP1.trim(),
          founderName: founderName.trim(),
          founderBadge: founderBadge.trim(),
          trustedSeal: trustedSeal.trim(),
          founderP1: founderP1.trim(),
          founderP2: founderP2.trim(),
          founderImageUrl: founderImageUrl.trim(),
          updated_at: new Date().toISOString(),
        },
        { merge: true }
      );
      setSuccess('Website settings saved to Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (adminProfile?.email) {
      setAdminEmail(adminProfile.email);
    }
  }, [adminProfile?.email]);

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    setSavingCreds(true);
    const res = await updateAdminCredentials({
      currentPassword,
      newEmail: adminEmail,
      newPassword: newPassword || undefined,
    });
    setSavingCreds(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setSuccess(
      isDemoSession
        ? 'Login email & password updated for this demo session.'
        : 'Login email & password updated.'
    );
  };

  const handleFounderImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFounder(true);
    setError(null);
    try {
      const url = await uploadSiteMedia(file, 'site');
      setFounderImageUrl(url);
      setSuccess('Founder photo uploaded. Click "Save Website Settings" to publish.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Founder photo upload failed.');
    } finally {
      setUploadingFounder(false);
    }
  };

  if (loading) {
    return (
      <Stack vAlign="center" hAlign="center" padding={8}>
        <Spinner size="lg" />
      </Stack>
    );
  }

  return (
    <Stack gap={5}>
      <Stack gap={1}>
        <Heading level={1}>Website Settings</Heading>
        <Text type="supporting" color="secondary">
          Manage contact numbers, WhatsApp, email, address, hero text, About, and Founder details.
        </Text>
      </Stack>

      {error && <Banner status="error" title="Error" description={error} isDismissable onDismiss={() => setError(null)} />}
      {success && <Banner status="success" title="Saved" description={success} isDismissable onDismiss={() => setSuccess(null)} />}

      <form onSubmit={handleUpdateCredentials}>
        <Card padding={5}>
          <Stack gap={4}>
            <Stack gap={1}>
              <Heading level={3}>Admin ID & Password</Heading>
              <Text size="sm" color="secondary">
                Update the Admin ID (email) or password you use to sign in.
              </Text>
            </Stack>
            <Stack direction="horizontal" gap={3} wrap="wrap">
              <TextInput
                label="Admin ID (Email)"
                type="email"
                value={adminEmail}
                onChange={setAdminEmail}
                placeholder="admin@balajimall.com"
                width={260}
              />
              <TextInput
                label="New Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Leave blank to keep current"
                width={260}
              />
              {!isDemoSession && (
                <TextInput
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  placeholder="Enter old password to save"
                  width={240}
                />
              )}
            </Stack>
            <Stack direction="horizontal" justify="end">
              <Button
                type="submit"
                label={savingCreds ? 'Saving...' : 'Save Admin ID & Password'}
                variant="primary"
                icon={<KeyRound size={16} />}
                isLoading={savingCreds}
              />
            </Stack>
          </Stack>
        </Card>
      </form>

      <form onSubmit={handleSave}>
        <Stack gap={4}>
          <Card padding={5}>
            <Stack gap={4}>
              <Heading level={3}>Contact Details</Heading>
              <TextInput label="Phone Numbers (comma-separated)" value={phones} onChange={setPhones} width="100%" />
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="WhatsApp Number (digits with country code)" value={whatsappNumber} onChange={setWhatsappNumber} width={280} />
                <TextInput label="Email Address" type="email" value={email} onChange={setEmail} width={280} />
              </Stack>
              <TextInput label="Warehouse Address" value={address} onChange={setAddress} width="100%" />
            </Stack>
          </Card>

          <Card padding={5}>
            <Stack gap={4}>
              <Heading level={3}>Hero & About</Heading>
              <TextInput label="Hero Headline" value={heroTitle} onChange={setHeroTitle} width="100%" />
              <TextInput label="Hero Subtitle" value={heroSubtitle} onChange={setHeroSubtitle} width="100%" />
              <TextInput label="About Section Title" value={aboutTitle} onChange={setAboutTitle} width="100%" />
              <TextInput label="About Paragraph" value={aboutP1} onChange={setAboutP1} width="100%" />
            </Stack>
          </Card>

          <Card padding={5}>
            <Stack gap={4}>
              <Heading level={3}>Founder Details</Heading>
              <Stack direction="horizontal" gap={3} wrap="wrap">
                <TextInput label="Founder Name" value={founderName} onChange={setFounderName} width={260} />
                <TextInput label="Founder Badge" value={founderBadge} onChange={setFounderBadge} width={220} />
                <TextInput label="Trust Seal Label" value={trustedSeal} onChange={setTrustedSeal} width={200} />
              </Stack>
              <Stack direction="horizontal" gap={3} wrap="wrap" vAlign="end">
                <TextInput label="Founder Photo URL" value={founderImageUrl} onChange={setFounderImageUrl} width={340} />
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 bg-white text-xs font-medium cursor-pointer">
                  <Upload size={14} />
                  <span>{uploadingFounder ? 'Uploading...' : 'Upload Founder Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => void handleFounderImageUpload(e)}
                    disabled={uploadingFounder}
                  />
                </label>
              </Stack>
              <TextInput label="Founder Bio (Paragraph 1)" value={founderP1} onChange={setFounderP1} width="100%" />
              <TextInput label="Founder Bio (Paragraph 2)" value={founderP2} onChange={setFounderP2} width="100%" />
            </Stack>
          </Card>

          <Stack direction="horizontal" justify="end">
            <Button
              type="submit"
              label={saving ? 'Saving...' : 'Save Website Settings'}
              variant="primary"
              icon={<Save size={16} />}
              isLoading={saving}
            />
          </Stack>
        </Stack>
      </form>
    </Stack>
  );
}
