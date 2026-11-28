import { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Building2, Bell, Shield, Palette, Save, Eye, EyeOff, Camera, Check, Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { fetchCurrentUser } from '../auth/authSlice';
import { toggleSidebarCollapsed } from '../../store/uiSlice';
import api from '../../services/api/axios';
import toast from 'react-hot-toast';

const TABS = [
  { key: 'profile',      label: 'Profile',       icon: User       },
  { key: 'organization', label: 'Organization',  icon: Building2  },
  { key: 'security',     label: 'Security',      icon: Shield     },
  { key: 'notifications',label: 'Notifications', icon: Bell       },
  { key: 'appearance',   label: 'Appearance',    icon: Palette    },
];

// ── Profile Tab ─────────────────────────────────────────────────────
function ProfileTab({ user }) {
  const dispatch = useDispatch();
  const fileRef  = useRef(null);
  const initialForm = {
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    phone:     user?.phone     || '',
    title:     user?.title     || '',
  };
  const [form, setForm] = useState(initialForm);
  const [avatar,   setAvatar]   = useState(null);
  const [preview,  setPreview]  = useState(user?.avatar || null);
  const [loading,  setLoading]  = useState(false);
  const [savedAt,  setSavedAt]  = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const isDirty = avatar != null || Object.keys(initialForm).some(k => form[k] !== initialForm[k]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return; }
    setLoading(true);
    try {
      await api.put('/settings/profile', form);
      await dispatch(fetchCurrentUser());
      toast.success('Profile updated successfully!');
      setSavedAt(new Date());
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update profile');
    } finally { setLoading(false); }
  };

  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="space-y-6 max-w-xl">
      {/* Avatar */}
      <div>
        <p className="section-title mb-4">Profile Photo</p>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center overflow-hidden border-2 border-primary/20">
              {preview
                ? <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
                : <span className="text-white font-display font-bold text-2xl">{initials}</span>
              }
            </div>
            <button onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary border-2 border-surface rounded-full flex items-center justify-center text-white hover:bg-primary/90 transition-colors shadow-md">
              <Camera size={13} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <p className="font-medium text-text-primary text-sm">{form.firstName} {form.lastName}</p>
            <p className="text-text-secondary text-xs mt-0.5">{user?.email}</p>
            <button onClick={() => fileRef.current?.click()} className="text-xs text-primary hover:underline mt-1.5 block">
              Upload new photo
            </button>
            <p className="text-text-secondary/60 text-[10px] mt-0.5">JPG or PNG, max 2MB</p>
          </div>
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* Form */}
      <div>
        <p className="section-title mb-4">Personal Information</p>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input value={form.firstName} onChange={e => set('firstName', e.target.value)} className="input" placeholder="Arjun" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input value={form.lastName} onChange={e => set('lastName', e.target.value)} className="input" placeholder="Mehta" />
            </div>
          </div>
          <div>
            <label className="label">Email Address</label>
            <input value={user?.email || ''} className="input opacity-60 cursor-not-allowed" disabled />
            <p className="text-text-secondary/60 text-xs mt-1">Email cannot be changed. Contact support if needed.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Phone Number</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="label">Job Title</label>
              <input value={form.title} onChange={e => set('title', e.target.value)} className="input" placeholder="Sales Manager" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={loading || !isDirty} className="btn-primary">
          <Save size={15} /> {loading ? 'Saving...' : 'Save Changes'}
        </button>
        {!isDirty && savedAt && (
          <span className="text-xs text-text-secondary flex items-center gap-1">
            <Check size={13} className="text-success" /> Saved {savedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        {isDirty && <span className="text-xs text-warning">Unsaved changes</span>}
      </div>
    </div>
  );
}

// ── Organization Tab ────────────────────────────────────────────────
function OrgTab({ organization }) {
  const dispatch = useDispatch();
  const initialForm = {
    name:     organization?.name     || '',
    industry: organization?.industry || '',
    size:     organization?.size     || '',
    timezone: organization?.settings?.timezone || organization?.timezone || 'Asia/Kolkata',
    currency: organization?.settings?.currency || organization?.currency || 'INR',
  };
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const isDirty = Object.keys(initialForm).some(k => form[k] !== initialForm[k]);

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Organization name is required'); return; }
    setLoading(true);
    try {
      await api.put('/settings/organization', form);
      await dispatch(fetchCurrentUser());
      toast.success('Organization updated!');
      setSavedAt(new Date());
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update organization');
    } finally { setLoading(false); }
  };

  const planColors = { free:'badge-neutral', trial:'badge-warning', starter:'badge-primary', professional:'badge-success', enterprise:'badge-success' };

  return (
    <div className="space-y-6 max-w-xl">
      {/* Plan banner */}
      {organization?.subscription && (
        <div className="p-4 rounded-[var(--radius)] bg-primary/5 border border-primary/15">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-text-primary text-sm">Current Plan</p>
              <p className="text-text-secondary text-xs mt-0.5">Manage your subscription and billing</p>
            </div>
            <span className={`badge ${planColors[organization.subscription.plan] || 'badge-neutral'} capitalize text-sm px-3 py-1`}>
              {organization.subscription.plan}
            </span>
          </div>
        </div>
      )}

      <div>
        <p className="section-title mb-4">Organization Details</p>
        <div className="space-y-4">
          <div>
            <label className="label">Organization Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Acme Corp" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Industry</label>
              <select value={form.industry} onChange={e => set('industry', e.target.value)} className="input">
                <option value="">Select industry</option>
                {['technology','finance','healthcare','retail','manufacturing','education','real_estate','other'].map(i => (
                  <option key={i} value={i} className="capitalize">{i.replace('_',' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Company Size</label>
              <select value={form.size} onChange={e => set('size', e.target.value)} className="input">
                <option value="">Select size</option>
                {['1-10','11-50','51-200','201-500','501-1000','1000+'].map(s => (
                  <option key={s} value={s}>{s} employees</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Currency</label>
              <select value={form.currency} onChange={e => set('currency', e.target.value)} className="input">
                {[['INR','₹ Indian Rupee'],['USD','$ US Dollar'],['EUR','€ Euro'],['GBP','£ British Pound'],['AED','د.إ UAE Dirham']].map(([v,l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Timezone</label>
              <select value={form.timezone} onChange={e => set('timezone', e.target.value)} className="input">
                {['Asia/Kolkata','Asia/Dubai','Asia/Singapore','Asia/Tokyo','Europe/London','America/New_York','America/Los_Angeles'].map(tz => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={loading || !isDirty} className="btn-primary">
          <Save size={15} /> {loading ? 'Saving...' : 'Save Organization'}
        </button>
        {!isDirty && savedAt && (
          <span className="text-xs text-text-secondary flex items-center gap-1">
            <Check size={13} className="text-success" /> Saved {savedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        {isDirty && <span className="text-xs text-warning">Unsaved changes</span>}
      </div>
    </div>
  );
}

// ── Security Tab ─────────────────────────────────────────────────────
function SecurityTab() {
  const [form, setForm]   = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [show, setShow]   = useState({ current:false, new:false, confirm:false });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleShow = (k) => setShow(s => ({ ...s, [k]: !s[k] }));

  const getStrength = (pwd) => {
    if (!pwd) return 0;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };
  const strength = getStrength(form.newPassword);
  const strengthLabels = ['','Weak','Fair','Good','Strong'];
  const strengthColors = ['','bg-danger','bg-warning','bg-primary','bg-success'];
  const strengthTextColors = ['','text-danger','text-warning','text-primary','text-success'];

  const handleChange = async () => {
    if (!form.currentPassword) { toast.error('Current password is required'); return; }
    if (form.newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    if (form.newPassword !== form.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.put('/settings/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully!');
      setForm({ currentPassword:'', newPassword:'', confirm:'' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to change password');
    } finally { setLoading(false); }
  };

  const PwdField = ({ field, label, showKey }) => (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <input type={show[showKey] ? 'text' : 'password'} value={form[field]}
          onChange={e => set(field, e.target.value)} className="input pr-10" />
        <button type="button" onClick={() => toggleShow(showKey)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors">
          {show[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-xl">
      <div className="card p-5 space-y-4">
        <p className="section-title">Change Password</p>
        <PwdField field="currentPassword" label="Current Password" showKey="current" />
        <div>
          <PwdField field="newPassword" label="New Password" showKey="new" />
          {form.newPassword && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-border'}`} />
                ))}
              </div>
              <p className={`text-xs font-medium ${strengthTextColors[strength]}`}>{strengthLabels[strength]} password</p>
            </div>
          )}
        </div>
        <PwdField field="confirm" label="Confirm New Password" showKey="confirm" />
        <button onClick={handleChange} disabled={loading} className="btn-primary">
          <Shield size={15} /> {loading ? 'Updating...' : 'Update Password'}
        </button>
      </div>

      <div className="card p-5">
        <p className="section-title mb-1">Two-Factor Authentication</p>
        <p className="text-text-secondary text-sm mb-4">Add an extra layer of security to your account.</p>
        <div className="flex items-center justify-between p-3 bg-background rounded-[var(--radius)] border border-border">
          <div>
            <p className="text-sm font-medium text-text-primary">Authenticator App</p>
            <p className="text-xs text-text-secondary">Use an app like Google Authenticator</p>
          </div>
          <span className="text-xs px-2 py-1 bg-border text-text-secondary rounded-full">Coming Soon</span>
        </div>
      </div>
    </div>
  );
}

// ── Notifications Tab ────────────────────────────────────────────────
function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    emailNewLead:     true,
    emailDealWon:     true,
    emailDailyDigest: false,
    emailWeeklyReport:true,
    pushNewLead:      true,
    pushDealUpdate:   false,
    pushActivityDue:  true,
  });
  const [loading, setLoading] = useState(false);

  const toggle = (k) => setPrefs(p => ({ ...p, [k]: !p[k] }));

  const Switch = ({ k }) => (
    <button onClick={() => toggle(k)}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${prefs[k] ? 'bg-primary' : 'bg-border'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${prefs[k] ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );

  const groups = [
    { label: 'Email Notifications', items: [
      { k:'emailNewLead',      label:'New lead assigned',      desc:'When a lead is assigned to you' },
      { k:'emailDealWon',      label:'Deal closed won',        desc:'When a deal moves to Closed Won' },
      { k:'emailDailyDigest',  label:'Daily digest',           desc:'Daily summary of your pipeline activity' },
      { k:'emailWeeklyReport', label:'Weekly report',          desc:'Weekly performance summary every Monday' },
    ]},
    { label: 'Push Notifications', items: [
      { k:'pushNewLead',     label:'New lead notification',  desc:'Browser push when a new lead is assigned' },
      { k:'pushDealUpdate',  label:'Deal stage updates',     desc:'When your deals move between stages' },
      { k:'pushActivityDue', label:'Activity reminders',     desc:'Reminders for due and overdue activities' },
    ]},
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/settings/preferences', { notifications: prefs });
      toast.success('Notification preferences saved!');
    } catch { toast.error('Failed to save preferences'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 max-w-xl">
      {groups.map(group => (
        <div key={group.label} className="card p-5">
          <p className="section-title mb-4">{group.label}</p>
          <div className="space-y-3">
            {group.items.map(item => (
              <div key={item.k} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-text-primary">{item.label}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{item.desc}</p>
                </div>
                <Switch k={item.k} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button onClick={handleSave} disabled={loading} className="btn-primary">
        <Save size={15} /> {loading ? 'Saving...' : 'Save Preferences'}
      </button>
    </div>
  );
}

// ── Theme live-preview swatch ───────────────────────────────────────
function ThemeSwatch({ kind }) {
  if (kind === 'system') {
    return (
      <div className="w-full h-12 rounded-md overflow-hidden border border-black/10 flex">
        <div style={{ background: '#0F172A', width: '16%' }} />
        <div style={{ background: '#F8FAFC' }} className="flex-1 p-1.5 flex flex-col gap-1">
          <div style={{ background: '#FFFFFF' }} className="h-2.5 w-2/3 rounded-sm" />
          <div style={{ background: '#E2E8F0' }} className="h-1 w-full rounded-sm" />
        </div>
        <div style={{ background: '#0F172A' }} className="flex-1 p-1.5 flex flex-col gap-1">
          <div style={{ background: '#1E293B' }} className="h-2.5 w-2/3 rounded-sm" />
          <div style={{ background: '#334155' }} className="h-1 w-full rounded-sm" />
        </div>
      </div>
    );
  }
  const dark = kind === 'dark';
  return (
    <div className="w-full h-12 rounded-md overflow-hidden border border-black/10 flex">
      <div style={{ background: dark ? '#020617' : '#0F172A', width: '16%' }} />
      <div style={{ background: dark ? '#0F172A' : '#F8FAFC' }} className="flex-1 p-1.5 flex flex-col gap-1">
        <div style={{ background: dark ? '#1E293B' : '#FFFFFF' }} className="h-2.5 w-2/3 rounded-sm" />
        <div style={{ background: dark ? '#334155' : '#E2E8F0' }} className="h-1 w-full rounded-sm" />
        <div style={{ background: dark ? '#334155' : '#E2E8F0' }} className="h-1 w-4/5 rounded-sm" />
      </div>
    </div>
  );
}

// ── Appearance Tab ───────────────────────────────────────────────────
function AppearanceTab() {
  const { theme, setTheme, density, setDensity } = useTheme();
  const dispatch = useDispatch();
  const { sidebarCollapsed } = useSelector(s => s.ui);

  const themes = [
    { key:'light',  label:'Light',  icon:Sun,     desc:'Clean and bright' },
    { key:'dark',   label:'Dark',   icon:Moon,    desc:'Easy on the eyes' },
    { key:'system', label:'System', icon:Monitor, desc:'Follow OS setting' },
  ];

  const densities = [
    { key:'comfortable', label:'Comfortable', desc:'More breathing room' },
    { key:'standard',    label:'Standard',    desc:'Balanced default' },
    { key:'compact',     label:'Compact',     desc:'See more at once' },
  ];

  return (
    <div className="space-y-6 max-w-xl">
      <div className="card p-5">
        <p className="section-title mb-1">Color Theme</p>
        <p className="text-text-secondary text-sm mb-5">Choose how SalesVerse looks on your device. Live preview updates as you pick — your choice is saved automatically.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themes.map(({ key, label, icon: Icon, desc }) => (
            <button key={key} onClick={() => setTheme(key)}
              className={`relative p-3 rounded-[var(--radius-lg)] border-2 text-left transition-all hover:shadow-card ${theme === key ? 'border-primary bg-primary/5 shadow-card' : 'border-border bg-background hover:border-primary/30'}`}>
              {theme === key && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center z-10">
                  <Check size={11} className="text-white" />
                </div>
              )}
              <ThemeSwatch kind={key} />
              <div className="flex items-center gap-2 mt-3">
                <Icon size={14} className={theme === key ? 'text-primary' : 'text-text-secondary'} />
                <p className={`font-semibold text-sm ${theme === key ? 'text-primary' : 'text-text-primary'}`}>{label}</p>
              </div>
              <p className="text-text-secondary text-xs mt-0.5">{desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <p className="section-title mb-1">Sidebar</p>
        <p className="text-text-secondary text-sm mb-4">Customize the navigation sidebar layout.</p>
        <div className="flex items-center justify-between py-2 gap-4">
          <div>
            <p className="text-sm font-medium text-text-primary">Compact sidebar</p>
            <p className="text-xs text-text-secondary">Show icons only, without labels — you can also toggle this from the sidebar itself</p>
          </div>
          <button
            onClick={() => dispatch(toggleSidebarCollapsed())}
            role="switch" aria-checked={sidebarCollapsed}
            className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${sidebarCollapsed ? 'bg-primary' : 'bg-border'}`}>
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${sidebarCollapsed ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </div>

      <div className="card p-5">
        <p className="section-title mb-1">Density</p>
        <p className="text-text-secondary text-sm mb-4">Control the spacing and density of tables, buttons, and form fields across the app.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {densities.map(({ key, label, desc }) => (
            <button key={key} onClick={() => setDensity(key)}
              className={`p-3 rounded-[var(--radius)] border-2 text-left transition-all ${density === key ? 'border-primary text-primary bg-primary/5' : 'border-border text-text-secondary hover:border-primary/30'}`}>
              <p className="text-sm font-medium">{label}</p>
              <p className="text-xs mt-0.5 opacity-75">{desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main Settings Page ───────────────────────────────────────────────
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const { user, organization } = useSelector(s => s.auth);

  const content = {
    profile:      <ProfileTab user={user} />,
    organization: <OrgTab organization={organization} />,
    security:     <SecurityTab />,
    notifications:<NotificationsTab />,
    appearance:   <AppearanceTab />,
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="font-display font-bold text-text-primary text-xl">Settings</h2>
        <p className="text-text-secondary text-sm mt-0.5">Manage your account, organization and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Tab nav */}
        <aside className="md:w-52 shrink-0">
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0 scrollbar-hide">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius)] text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === key
                    ? 'bg-primary/8 text-primary'
                    : 'text-text-secondary hover:bg-background hover:text-text-primary'
                }`}>
                {activeTab === key && (
                  <span className="hidden md:block absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" />
                )}
                <Icon size={16} className={activeTab === key ? 'text-primary' : 'text-text-secondary'} />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Tab content */}
        <div className="flex-1 card p-5 sm:p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
          <h3 className="font-display font-semibold text-text-primary mb-5">
            {TABS.find(t => t.key === activeTab)?.label}
          </h3>
          <div key={activeTab} className="animate-fade-in">
            {content[activeTab]}
          </div>
        </div>
      </div>
    </div>
  );
}
