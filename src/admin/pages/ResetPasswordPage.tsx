import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useAuth } from '../AuthContext';

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      setDone(true);
    }
  };

  return (
    <Stack vAlign="center" hAlign="center" minHeight="100dvh" padding={4}>
      <Card maxWidth={420} width="100%" padding={6} elevation="med">
        <Stack gap={5}>
          <Stack gap={1}>
            <Stack direction="horizontal" gap={2} vAlign="center">
              <KeyRound size={20} />
              <Heading level={2}>Choose new password</Heading>
            </Stack>
            <Text type="supporting" color="secondary" size="sm">
              Set a strong password for your Balaji Mall admin account.
            </Text>
          </Stack>

          {error && (
            <Banner status="error" title="Update failed" description={error} />
          )}

          {done ? (
            <Stack gap={4}>
              <Banner
                status="success"
                title="Password updated"
                description="Your password has been changed. You can now continue to the admin dashboard."
              />
              <Button
                label="Go to Admin Dashboard"
                variant="primary"
                onClick={() => navigate('/admin', { replace: true })}
                width="100%"
              />
            </Stack>
          ) : (
            <form onSubmit={handleSubmit}>
              <Stack gap={4}>
                <TextInput
                  type="password"
                  label="New password"
                  value={password}
                  onChange={setPassword}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  width="100%"
                />
                <TextInput
                  type="password"
                  label="Confirm new password"
                  value={confirm}
                  onChange={setConfirm}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  width="100%"
                />
                <Button
                  type="submit"
                  label={submitting ? 'Updating...' : 'Update password'}
                  variant="primary"
                  isLoading={submitting}
                  width="100%"
                />
              </Stack>
            </form>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
