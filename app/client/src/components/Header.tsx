import { useAuth } from '../auth/AuthContext';
import { useState } from 'react';
import {
  Avatar,
  Button,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  MenuDivider,
  Text,
} from '@fluentui/react-components';
import {
  Navigation24Regular,
  Dismiss24Regular,
  Person20Regular,
  Settings20Regular,
  SignOut20Regular,
} from '@fluentui/react-icons';
import './Header.css';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/', current: true },
  { label: 'Videos', href: '/videos', current: false },
];

export default function HeaderComponent() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={"header"}>
      <div className={"container"}>
        {/* Left: Logo & Navigation */}
        <div className={"leftSection"}>
          <a href="/" className={"logoLink"}>
            <div className={"logoBadge"}>Y</div>
            <Text weight="bold" size={400}>
              Youtube
            </Text>
          </a>

          <nav aria-label="Main navigation" className={"desktopNav"}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                className={`navLink ${item.current ? "navLinkActive" : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right: User Profile Menu & Mobile Toggle */}
        <div className={"rightSection"}>
          <Menu positioning="below-end">
            <MenuTrigger disableButtonEnhancement>
              <button
                type="button"
                className={"userTrigger"}
                aria-label="User account menu"
              >
                <Avatar
                  name={user?.name}
                  image={undefined}
                  size={32}
                  color="brand"
                />
                <div className={"userInfoText"}>
                  <Text size={200} weight="semibold">
                    {user?.name}
                  </Text>
                  <Text size={100} style={{ color: 'var(--colorNeutralForeground3)' }}>
                    {user?.email}
                  </Text>
                </div>
              </button>
            </MenuTrigger>

            <MenuPopover>
              <MenuList>
                <MenuItem icon={<Person20Regular />}>Your Profile</MenuItem>
                <MenuItem icon={<Settings20Regular />}>Settings</MenuItem>
                <MenuDivider />
                <MenuItem icon={<SignOut20Regular />} onClick={() => void logout()}>
                  Sign out
                </MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>

          <Button
            className={"mobileMenuBtn"}
            appearance="subtle"
            icon={mobileOpen ? <Dismiss24Regular /> : <Navigation24Regular />}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          />
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav aria-label="Mobile navigation" className={"mobileDrawer"}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={`navLink ${item.current ? "navLinkActive" : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
