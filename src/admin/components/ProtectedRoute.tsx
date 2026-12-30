import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useAuth } from '../AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, adminProfile, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Stack vAlign="center" hAlign="center" minHeight="100dvh" gap={3}>
        <Spinner size="lg" />
        <Text type="supporting" color="secondary">
          Verifying admin session...
        </Text>
      </Stack>
    );
  }

  if (!session || !adminProfile || !adminProfile.is_active) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
