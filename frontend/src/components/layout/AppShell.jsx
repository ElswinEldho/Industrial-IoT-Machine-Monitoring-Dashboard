import { useState, useEffect } from 'react';
import { Link, useLocation, useInRouterContext } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
} from 'lucide-react';
import { Sidebar, TopBar, NavItem } from '@/components/navigation';
import { DrawerWrapper } from '@/components/overlays';

const SIDEBAR_STORAGE_KEY = 'plantpulse.sidebar.collapsed';

function readInitialCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

import { PlantPulseLogo } from '@/components/shared/PlantPulseLogo';

function PlantPulseBrand({ collapsed = false, inRouter = false }) {
  const [focused, setFocused] = useState(false);

  const logo = (
    <PlantPulseLogo
      width={collapsed ? 44 : 52}
      height={collapsed ? 44 : 52}
      showWordmark={!collapsed}
      showSubtitle={!collapsed}
      showTooltipOnFocus={focused}
    />
  );

  const brandClasses =
    'min-w-0 rounded-lg cursor-pointer transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900';

  if (inRouter) {
    return (
      <Link
        to="/"
        aria-label="PlantPulse Home"
        title={collapsed ? 'PlantPulse' : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={brandClasses}
      >
        {logo}
      </Link>
    );
  }

  return (
    <div
      tabIndex={0}
      aria-label="PlantPulse"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={brandClasses}
    >
      {logo}
    </div>
  );
}

export function AppShell({ rightContent = null, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readInitialCollapsed);
  const inRouter = useInRouterContext();
  const location = inRouter ? useLocation() : { pathname: '/' };
  const isFloors = location.pathname.startsWith('/floors');

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [collapsed]);

  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  const sidebarBrand = collapsed ? (
    <div className="flex flex-col items-center gap-2 py-2 w-full">
      <PlantPulseBrand collapsed inRouter={inRouter} />
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        title={toggleLabel}
        aria-label={toggleLabel}
        aria-expanded={false}
        className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  ) : (
    <div className="flex items-center justify-between gap-2 w-full min-w-0">
      <PlantPulseBrand inRouter={inRouter} />
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        title={toggleLabel}
        aria-label={toggleLabel}
        aria-expanded={true}
        className="shrink-0 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );

  const sidebarFooter = collapsed ? (
    <div
      title="Supervisor Console"
      aria-label="Supervisor Console"
      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E293B] border border-slate-600 text-slate-200"
    >
      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
    </div>
  ) : (
    <div className="space-y-1.5">
      <span className="inline-flex items-center rounded-md bg-[#1E293B] px-2.5 py-1 text-xs font-semibold text-slate-100 border border-slate-600">
        Supervisor Console
      </span>
      <p className="text-xs text-slate-300">PlantPulse Monitoring</p>
    </div>
  );

  const renderNavItems = (isCollapsed = false) => (
    <>
      <NavItem
        href="/"
        icon={<LayoutDashboard className="h-5 w-5" />}
        label="Dashboard"
        active={!isFloors}
        collapsed={isCollapsed}
        onClick={() => setMobileMenuOpen(false)}
      />
      <NavItem
        href="/floors"
        icon={<Layers className="h-5 w-5" />}
        label="Floors"
        active={isFloors}
        collapsed={isCollapsed}
        onClick={() => setMobileMenuOpen(false)}
      />
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop & Tablet Collapsible Sidebar */}
      <Sidebar
        theme="dark"
        collapsed={collapsed}
        className="hidden md:flex sticky top-0 h-screen"
        brand={sidebarBrand}
        footer={sidebarFooter}
      >
        <nav className="space-y-1" aria-label="Primary navigation">
          {renderNavItems(collapsed)}
        </nav>
      </Sidebar>

      {/* Mobile TopBar */}
      <div className="md:hidden">
        <TopBar
          theme="dark"
          className="px-4 sm:px-6"
          left={
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <Menu className="h-5 w-5" />
              </button>
              <PlantPulseBrand />
            </div>
          }
          right={
            rightContent || (
              <span className="hidden sm:inline-flex items-center rounded-md bg-[#1E293B] px-2.5 py-1 text-xs font-medium text-slate-100 border border-slate-600">
                Supervisor Console
              </span>
            )
          }
        />
      </div>

      {/* Mobile Navigation Drawer */}
      <DrawerWrapper
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="PlantPulse"
        side="left"
        theme="dark"
      >
        <div className="flex flex-col h-full justify-between space-y-6">
          <nav className="space-y-1" aria-label="Mobile navigation">
            {renderNavItems(false)}
          </nav>
          <div className="border-t border-[#1E293B] pt-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center rounded-md bg-[#1E293B] px-2.5 py-1 text-xs font-semibold text-slate-100 border border-slate-600">
                Supervisor Console
              </span>
              <p className="text-xs text-slate-300">PlantPulse Monitoring</p>
            </div>
          </div>
        </div>
      </DrawerWrapper>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AppShell;
