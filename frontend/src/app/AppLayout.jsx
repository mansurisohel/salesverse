import { Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from '../components/navigation/Sidebar';
import Topbar from '../components/navigation/Topbar';

const pageTitles = {
  '/app/dashboard':  'Dashboard',
  '/app/leads':      'Leads',
  '/app/customers':  'Customers',
  '/app/pipeline':   'Sales Pipeline',
  '/app/activities': 'Activities',
  '/app/analytics':  'Analytics',
  '/app/ai':         'AI Suite',
  '/app/settings':   'Settings',
};

export default function AppLayout() {
  const location = useLocation();
  const { sidebarCollapsed } = useSelector((s) => s.ui);
  const title = pageTitles[location.pathname] ||
    Object.entries(pageTitles).find(([k]) => location.pathname.startsWith(k))?.[1] || 'SalesVerse';

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar title={title} />
      {/* On desktop: push right of sidebar (width depends on collapsed state). On mobile: full width. */}
      <main className={`pt-16 min-h-screen transition-[padding] duration-300 ${sidebarCollapsed ? 'lg:pl-[var(--nav-width-collapsed)]' : 'lg:pl-[var(--nav-width)]'}`}>
        <div className="p-4 sm:p-6 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
