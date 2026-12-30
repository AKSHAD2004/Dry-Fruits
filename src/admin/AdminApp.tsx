import './admin.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../astryx-themes';
import { AuthProvider } from './AuthContext';
import { AdminLayout } from './components/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardPage } from './pages/DashboardPage';
import { EnquiriesPage } from './pages/EnquiriesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { GalleryReviewsPage } from './pages/GalleryReviewsPage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductsPage } from './pages/ProductsPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SettingsPage } from './pages/SettingsPage';
import { TeamPage } from './pages/TeamPage';
import { WholesaleRatesPage } from './pages/WholesaleRatesPage';

export default function AdminApp() {
  return (
    <div className="admin-root">
      <Theme theme={themes[defaultThemeSlug]} mode="light">
        <AuthProvider>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
            <Route
              path="*"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <Routes>
                      <Route index element={<DashboardPage />} />
                      <Route path="enquiries" element={<EnquiriesPage />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="products" element={<ProductsPage />} />
                      <Route path="rates" element={<WholesaleRatesPage />} />
                      <Route path="gallery-reviews" element={<GalleryReviewsPage />} />
                      <Route path="team" element={<TeamPage />} />
                      <Route path="settings" element={<SettingsPage />} />
                      <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Routes>
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </Theme>
    </div>
  );
}
