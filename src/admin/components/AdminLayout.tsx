import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Package,
  Settings,
  Users,
} from 'lucide-react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Button } from '@astryxdesign/core/Button';
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from '@astryxdesign/core/SideNav';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TopNav, TopNavHeading } from '@astryxdesign/core/TopNav';
import { useAuth } from '../AuthContext';

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/enquiries', label: 'Enquiries', icon: MessageSquareText },
  { path: '/admin/products', label: 'Products', icon: Package },
  { path: '/admin/rates', label: 'Wholesale Rates', icon: IndianRupee },
  { path: '/admin/gallery-reviews', label: 'Gallery & Reviews', icon: ImageIcon },
  { path: '/admin/team', label: 'Team & Access', icon: Users },
  { path: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { adminProfile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const sideNav = (
    <SideNav
      header={
        <SideNavHeading heading="Balaji Mall" subheading="Wholesale Admin" />
      }
      footer={
        <Stack gap={2} padding={2}>
          <Text type="supporting" size="xsm" color="secondary" maxLines={1}>
            {adminProfile?.email}
          </Text>
          <Button
            label="Log out"
            variant="secondary"
            size="sm"
            icon={<LogOut size={16} />}
            onClick={handleLogout}
            width="100%"
          />
        </Stack>
      }
    >
      <SideNavSection title="Management">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isSelected =
            item.path === '/admin'
              ? location.pathname === '/admin' || location.pathname === '/admin/'
              : location.pathname.startsWith(item.path);
          return (
            <SideNavItem
              key={item.path}
              label={item.label}
              icon={<Icon size={18} />}
              isSelected={isSelected}
              onClick={() => navigate(item.path)}
            />
          );
        })}
      </SideNavSection>
      <SideNavSection title="Website">
        <SideNavItem
          label="View Public Site"
          icon={<ExternalLink size={18} />}
          onClick={() => {
            window.open('/', '_blank', 'noopener,noreferrer');
          }}
        />
      </SideNavSection>
    </SideNav>
  );

  const topNav = (
    <TopNav
      heading={<TopNavHeading heading="Balaji Mall Admin" />}
      endContent={
        <Stack direction="horizontal" gap={2} vAlign="center">
          <Text type="supporting" size="sm" color="secondary">
            {adminProfile?.full_name || 'Admin'}
          </Text>
          <Button
            label="Log out"
            variant="ghost"
            size="sm"
            icon={<LogOut size={16} />}
            onClick={handleLogout}
          />
        </Stack>
      }
    />
  );

  return (
    <AppShell sideNav={sideNav} topNav={topNav} contentPadding={6} height="fill">
      {children}
    </AppShell>
  );
}
