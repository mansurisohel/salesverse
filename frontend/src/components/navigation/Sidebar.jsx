import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard, UserCheck, Activity, BarChart3, X,
  Settings, LogOut, Target, Briefcase, Bot, Home,
  ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { toggleSidebar, toggleSidebarCollapsed } from '../../store/uiSlice';
import { logoutUser } from '../../features/auth/authSlice';
import toast from 'react-hot-toast';

const navGroups = [
  {
    label: 'General',
    items: [
      { to: '/', icon: Home, label: 'View Homepage', external: true },
    ],
  },
  {
    label: 'Main',
    items: [
      { to: '/app/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/app/leads',      icon: Target,          label: 'Leads'      },
      { to: '/app/customers',  icon: UserCheck,       label: 'Customers'  },
      { to: '/app/pipeline',   icon: Briefcase,       label: 'Pipeline'   },
      { to: '/app/activities', icon: Activity,        label: 'Activities' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/app/analytics', icon: BarChart3, label: 'Analytics' },
      { to: '/app/ai',        icon: Bot,       label: 'AI Suite'  },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export default function Sidebar() {
  const dispatch  = useDispatch();
  const { sidebarOpen, sidebarCollapsed } = useSelector(s => s.ui);
  const { user, organization } = useSelector(s => s.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch({ type: 'ui/closeSidebar' });
    toast.success('Signed out successfully');
  };

  const closeMobile = () => dispatch(toggleSidebar());
  const collapsed   = sidebarCollapsed;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={closeMobile} />
      )}

      {/* Sidebar */}
      <aside
        className={[
          'fixed left-0 top-0 h-screen bg-secondary flex flex-col z-40',
          'transition-[width,transform] duration-250 ease-out',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          collapsed ? 'w-[var(--nav-width-collapsed)]' : 'w-[var(--nav-width)]',
        ].join(' ')}
      >
        {/* ── Header: logo + toggle ── */}
        <div className={`flex items-center h-16 border-b border-white/8 shrink-0 px-3 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {/* Logo */}
          <div className={`flex items-center gap-1.5 overflow-hidden min-w-0 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-8 h-8 shrink-0">
              <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden min-w-0">
                <p className="font-display font-bold text-[15px] leading-tight truncate">
                  <span style={{ color: '#8FAFD8' }}>Sales</span><span style={{ color: '#7FC7BE' }}>Verse</span>
                </p>
                <p className="text-[9px] text-primary-100 font-semibold tracking-widest uppercase truncate">AI Platform</p>
              </div>
            )}
          </div>

          {/* Desktop collapse toggle — right of logo */}
          <button
            onClick={() => dispatch(toggleSidebarCollapsed())}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-7 h-7 items-center justify-center rounded-md text-slate-500 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>

          {/* Mobile close button */}
          <button onClick={closeMobile} className="lg:hidden w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0">
            <X size={16} />
          </button>
        </div>

        {/* Org badge */}
        {organization && !collapsed && (
          <div className="mx-3 mt-2.5 px-3 py-2 rounded-lg bg-white/5 border border-white/8 shrink-0">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Organisation</p>
            <p className="text-white text-[13px] font-semibold truncate">{organization.name}</p>
            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-primary/20 text-primary-100 capitalize tracking-wide">
              {organization.subscription?.plan || 'free'}
            </span>
          </div>
        )}

        {/* ── Nav ── no scrollbar */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4 scrollbar-hide">
          {navGroups.map(group => (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-3 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest truncate select-none">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map(({ to, icon: Icon, label, external }) => (
                  <li key={to + label} className="relative group/item">
                    {external ? (
                      <a
                        href={to}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={collapsed ? label : undefined}
                        className={`nav-item-base nav-item-idle ${collapsed ? 'justify-center px-2' : ''}`}
                      >
                        <Icon size={17} className="shrink-0" />
                        {!collapsed && <span className="truncate">{label}</span>}
                      </a>
                    ) : (
                    <NavLink
                      to={to}
                      title={collapsed ? label : undefined}
                      onClick={() => { if (window.innerWidth < 1024) closeMobile(); }}
                      className={({ isActive }) =>
                        `nav-item-base ${isActive ? 'nav-item-active' : 'nav-item-idle'} ${collapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon size={17} className="shrink-0" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </NavLink>
                    )}
                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2.5 px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-medium whitespace-nowrap opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-50 shadow-modal hidden lg:block">
                        {label}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* ── Footer ── */}
        <div className="border-t border-white/8 p-2 space-y-1 shrink-0">
          <button onClick={handleLogout} title={collapsed ? 'Sign Out' : undefined}
            className={`nav-item-idle w-full nav-item-base hover:bg-white/6 ${collapsed ? 'justify-center px-2' : ''}`}>
            <LogOut size={15} className="shrink-0" />
            {!collapsed && <span className="text-sm">Sign Out</span>}
          </button>
          {user && (
            <div className={`flex items-center gap-2.5 px-2 py-2 ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? `${user.firstName} ${user.lastName}` : undefined}>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-[#16232F] flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              {!collapsed && (
                <div className="overflow-hidden min-w-0">
                  <p className="text-white text-[13px] font-semibold truncate leading-tight">{user.firstName} {user.lastName}</p>
                  <p className="text-slate-500 text-[11px] truncate capitalize">{user.role?.replace(/_/g, ' ')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

