import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Bell, Plus, ChevronDown, Menu, Settings, LogOut, User, CheckCheck } from 'lucide-react';
import { toggleSidebar } from '../../store/uiSlice';
import { logoutUser } from '../../features/auth/authSlice';
import toast from 'react-hot-toast';

const MOCK_NOTIFICATIONS = [
  { id:1, type:'lead',     title:'New lead assigned',          desc:'Arjun Mehta from TCS was assigned to you',    time:'2m ago',  read:false, link:'/app/leads'     },
  { id:2, type:'deal',     title:'Deal moved to Negotiation',  desc:'Enterprise CRM Suite is now in Negotiation',  time:'1h ago',  read:false, link:'/app/pipeline'  },
  { id:3, type:'activity', title:'Follow-up due today',        desc:'Call with Priya Sharma at 3:00 PM',           time:'3h ago',  read:false, link:'/app/activities'},
  { id:4, type:'lead',     title:'Lead score updated',         desc:'Rahul Patel AI score increased to 92/100',    time:'1d ago',  read:true,  link:'/app/leads'     },
  { id:5, type:'deal',     title:'Deal closed won!',           desc:'Annual Support Contract — ₹8.5L closed',     time:'2d ago',  read:true,  link:'/app/pipeline'  },
];

const NOTIF_COLORS = {
  lead:     'bg-primary/10 text-primary',
  deal:     'bg-success/10 text-success',
  activity: 'bg-warning/10 text-warning',
};

export default function Topbar({ title }) {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { user }   = useSelector(s => s.auth);
  const { sidebarCollapsed } = useSelector(s => s.ui);

  const [userMenuOpen,  setUserMenuOpen]  = useState(false);
  const [notifOpen,     setNotifOpen]     = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [search,        setSearch]        = useState('');

  const notifRef   = useRef(null);
  const userRef    = useRef(null);

  const unread = notifications.filter(n => !n.read).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current  && !userRef.current.contains(e.target))  setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await dispatch(logoutUser());
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));

  const handleNotifClick = (notif) => {
    setNotifications(ns => ns.map(n => n.id === notif.id ? { ...n, read: true } : n));
    setNotifOpen(false);
    navigate(notif.link);
  };

  return (
    <header className={`fixed right-0 top-0 h-16 bg-surface/95 backdrop-blur-sm border-b border-border z-30 flex items-center px-4 sm:px-5 gap-3 left-0 transition-[left] duration-300 ${sidebarCollapsed ? 'lg:left-[var(--nav-width-collapsed)]' : 'lg:left-[var(--nav-width)]'}`}>
      {/* Hamburger */}
      <button onClick={() => dispatch(toggleSidebar())}
        className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:bg-background hover:text-text-primary transition-colors shrink-0">
        <Menu size={20} />
      </button>

      <h1 className="font-display text-base sm:text-lg font-bold text-text-primary mr-auto truncate">{title}</h1>

      {/* Search */}
      <div className="relative hidden sm:block">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary/50" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search..."
          className="pl-8 pr-4 py-2 bg-background border border-border rounded-lg text-sm w-44 focus:w-56 transition-all duration-300 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 placeholder:text-text-secondary/50" />
      </div>

      {/* Add Lead */}
      <Link to="/app/leads" className="btn-primary text-xs px-3 py-2 hidden md:flex shrink-0">
        <Plus size={14} /> New Lead
      </Link>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button onClick={() => { setNotifOpen(o => !o); setUserMenuOpen(false); }}
          className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-background text-text-secondary hover:text-text-primary transition-colors">
          <Bell size={18} />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-danger rounded-full flex items-center justify-center text-white text-[9px] font-bold border-2 border-surface">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-11 w-80 bg-surface border border-border rounded-[var(--radius-lg)] shadow-modal z-50 animate-scale-in overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <p className="font-display font-semibold text-text-primary text-sm">Notifications</p>
              {unread > 0 && (
                <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-primary hover:underline">
                  <CheckCheck size={12} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-text-secondary text-sm">No notifications</div>
              ) : notifications.map(n => (
                <button key={n.id} onClick={() => handleNotifClick(n)}
                  className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-background text-left transition-colors border-b border-border last:border-0 ${!n.read ? 'bg-primary/3' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${NOTIF_COLORS[n.type] || 'bg-border text-text-secondary'}`}>
                    <Bell size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium truncate ${!n.read ? 'text-text-primary' : 'text-text-secondary'}`}>{n.title}</p>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-xs text-text-secondary mt-0.5 line-clamp-1">{n.desc}</p>
                    <p className="text-xs text-text-secondary/50 mt-1">{n.time}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-4 py-2.5 border-t border-border">
              <Link to="/app/activities" onClick={() => setNotifOpen(false)} className="text-xs text-primary hover:underline block text-center">
                View all activity
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative" ref={userRef}>
        <button onClick={() => { setUserMenuOpen(o => !o); setNotifOpen(false); }}
          className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-background transition-colors">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <span className="text-sm font-medium text-text-primary hidden md:block max-w-24 truncate">{user?.firstName}</span>
          <ChevronDown size={14} className="text-text-secondary hidden md:block" />
        </button>

        {userMenuOpen && (
          <div className="absolute right-0 top-11 w-56 bg-surface border border-border rounded-[var(--radius-lg)] shadow-modal z-50 animate-scale-in overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <p className="font-semibold text-text-primary text-sm truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-text-secondary text-xs truncate">{user?.email}</p>
              <span className="inline-block mt-1.5 text-[10px] font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
                {user?.role?.replace('_',' ')}
              </span>
            </div>
            <div className="py-1">
              <Link to="/app/settings" onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-text-primary hover:bg-background transition-colors">
                <Settings size={15} className="text-text-secondary" /> Settings
              </Link>
              <Link to="/app/settings" onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-text-primary hover:bg-background transition-colors">
                <User size={15} className="text-text-secondary" /> Profile
              </Link>
            </div>
            <div className="py-1 border-t border-border">
              <button onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-danger hover:bg-danger/5 transition-colors">
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
