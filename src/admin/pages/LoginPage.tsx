import { FormEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { isFirebaseConfigured } from '../../lib/firebase';
import { useAuth } from '../AuthContext';

export function LoginPage() {
  const { session, adminProfile, authError, clearAuthError, signIn, signInDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session && adminProfile?.is_active) {
      navigate(from, { replace: true });
    }
  }, [session, adminProfile, navigate, from]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    }
  };

  const displayError = error || authError;

  return (
    <Stack vAlign="center" hAlign="center" minHeight="100dvh" padding={4}>
      <Card maxWidth={420} width="100%" padding={6} elevation="med">
        <Stack gap={5}>
          <Stack gap={1}>
            <Stack direction="horizontal" gap={2} vAlign="center">
              <Lock size={20} />
              <Heading level={2}>Balaji Mall Admin</Heading>
            </Stack>
            <Text type="supporting" color="secondary" size="sm">
              Sign in with your approved admin email and password.
            </Text>
          </Stack>

          {!isFirebaseConfigured && (
            <Banner
              status="warning"
              title="Firebase not configured"
              description="Add VITE_FIREBASE_* keys to your .env file to enable admin login."
            />
          )}

          {displayError && (
            <Banner
              status="error"
              title="Sign in failed"
              description={displayError}
              isDismissable
              onDismiss={() => {
                setError(null);
                clearAuthError();
              }}
            />
          )}

          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              <TextInput
                type="email"
                label="Email address"
                value={email}
                onChange={setEmail}
                placeholder="admin@balajimall.com"
                autoComplete="email"
                hasAutoFocus
                width="100%"
              />
              <TextInput
                type="password"
                label="Password"
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
                autoComplete="current-password"
                width="100%"
              />

              <Button
                type="submit"
                label={submitting ? 'Signing in...' : 'Sign in'}
                variant="primary"
                isLoading={submitting}
                isDisabled={!isFirebaseConfigured}
                width="100%"
              />

              <Button
                type="button"
                label={demoLoading ? 'Signing in...' : 'Demo Admin Login'}
                variant="secondary"
                isLoading={demoLoading}
                onClick={async () => {
                  setError(null);
                  clearAuthError();
                  setDemoLoading(true);
                  await signInDemo();
                  setDemoLoading(false);
                }}
                width="100%"
              />
            </Stack>
          </form>

          <Stack direction="horizontal" justify="between" vAlign="center" wrap="wrap" gap={2}>
            <Button
              label="Forgot password?"
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin/forgot-password')}
            />
            <Button
              label="Back to website"
              variant="ghost"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate('/')}
            />
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
