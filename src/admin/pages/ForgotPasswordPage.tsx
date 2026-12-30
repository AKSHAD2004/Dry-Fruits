import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useAuth } from '../AuthContext';

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSent(true);
    }
  };

  return (
    <Stack vAlign="center" hAlign="center" minHeight="100dvh" padding={4}>
      <Card maxWidth={420} width="100%" padding={6} elevation="med">
        <Stack gap={5}>
          <Stack gap={1}>
            <Stack direction="horizontal" gap={2} vAlign="center">
              <Mail size={20} />
              <Heading level={2}>Reset password</Heading>
            </Stack>
            <Text type="supporting" color="secondary" size="sm">
              Enter your admin email and we will send you a password reset link.
            </Text>
          </Stack>

          {error && (
            <Banner status="error" title="Request failed" description={error} />
          )}

          {sent ? (
            <Stack gap={4}>
              <Banner
                status="success"
                title="Reset link sent"
                description="If an approved admin account exists for that email, you will receive a password reset link shortly."
              />
              <Button
                label="Return to login"
                variant="primary"
                onClick={() => navigate('/admin/login')}
                width="100%"
              />
            </Stack>
          ) : (
            <form onSubmit={handleSubmit}>
              <Stack gap={4}>
                <TextInput
                  type="email"
                  label="Admin email"
                  value={email}
                  onChange={setEmail}
                  placeholder="admin@balajimall.com"
                  autoComplete="email"
                  hasAutoFocus
                  width="100%"
                />
                <Button
                  type="submit"
                  label={submitting ? 'Sending...' : 'Send reset link'}
                  variant="primary"
                  isLoading={submitting}
                  width="100%"
                />
              </Stack>
            </form>
          )}

          <Button
            label="Back to login"
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={14} />}
            onClick={() => navigate('/admin/login')}
          />
        </Stack>
      </Card>
    </Stack>
  );
}
