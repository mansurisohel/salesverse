import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  TrendingUp, TrendingDown, Users, UserCheck, DollarSign,
  Activity, ArrowRight, Phone, Mail, Calendar, CheckSquare,
  Sparkles, Target, Clock, Shield, Building2, BarChart3,
  RefreshCw, AlertCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import api from '../../services/api/axios';

const COLORS = ['#2B4A6E','#10B981','#F59E0B','#EF4444','#3F7268','#0891B2'];
const ACT_ICONS = { call: Phone, email: Mail, meeting: Calendar, task: CheckSquare, note: Activity };

// ── Sub-components ────────────────────────────────────────────────────
const Tooltip_ = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-xl p-3 shadow-modal text-xs">
      <p className="font-semibold text-text-primary mb-1">{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 999 ? `₹${(p.value/100000).toFixed(1)}L` : p.value}</p>)}
    </div>
  );
};

function useCountUp(target, active, duration = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active || target == null || isNaN(target)) return;
    let raf; let start = null;
    const step = (ts) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);
  return val;
}

function KPICard({ title, value, numericValue, format, sub, trend, icon: Icon, iconBg, loading }) {
  const animated = useCountUp(numericValue, !loading && numericValue != null);
  const display = (!loading && numericValue != null)
    ? (format ? format(Math.round(animated)) : Math.round(animated).toLocaleString('en-IN'))
    : value;
  return (
    <div className="card p-5">
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-border rounded w-1/2" />
          <div className="h-8 bg-border rounded w-3/4" />
          <div className="h-3 bg-border rounded w-1/3" />
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</p>
            <p className="font-metric text-2xl sm:text-3xl font-bold text-text-primary mt-1.5 leading-none">{display}</p>
            {sub && (
              <p className={`text-xs mt-2 flex items-center gap-1 ${trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-text-secondary'}`}>
                {trend === 'up' && <TrendingUp size={12} />}{trend === 'down' && <TrendingDown size={12} />}{sub}
              </p>
            )}
          </div>
          {Icon && (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg || 'bg-primary/10 text-primary'}`}>
              <Icon size={20} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Audit Logs Tab ────────────────────────────────────────────────────
function AuditLogsTab() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (filter) params.entity = filter;
      const { data } = await api.get('/audit', { params });
      setLogs(data.data?.logs || []);
    } catch { setLogs([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLogs(); }, [filter]);

  const ACTION_COLORS = {
    LOGIN: 'bg-primary/10 text-primary',
    LOGOUT: 'bg-border text-text-secondary',
    CREATE: 'bg-success/10 text-success',
    UPDATE: 'bg-warning/10 text-warning',
    DELETE: 'bg-danger/10 text-danger',
  };

  const getActionColor = (action) => {
    for (const [key, cls] of Object.entries(ACTION_COLORS)) {
      if (action?.toUpperCase().includes(key)) return cls;
    }
    return 'bg-border text-text-secondary';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-text-secondary text-sm">Track all user and system actions in your organisation.</p>
        <div className="flex gap-2">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="input text-xs w-36">
            <option value="">All entities</option>
            {['User','Lead','Customer','Deal','Activity','Organization'].map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <button onClick={fetchLogs} className="btn-secondary text-xs px-3">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background border-b border-border">
              <tr>
                {['User','Action','Entity','Description','Time'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? Array.from({length:5}).map((_,i) => (
                <tr key={i} className="animate-pulse">
                  {Array.from({length:5}).map((_,j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-border rounded" /></td>)}
                </tr>
              )) : logs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-text-secondary text-sm">
                  <Shield size={32} className="mx-auto mb-2 opacity-30" />
                  No audit logs yet. Actions will appear here as users interact with the system.
                </td></tr>
              ) : logs.map((log, i) => (
                <tr key={i} className="hover:bg-background/60 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                        {log.userId?.firstName?.[0]}{log.userId?.lastName?.[0]}
                      </div>
                      <span className="truncate max-w-24">{log.userId?.firstName} {log.userId?.lastName}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="table-cell text-text-secondary">{log.entity}</td>
                  <td className="table-cell text-text-secondary max-w-xs truncate">{log.description}</td>
                  <td className="table-cell text-text-secondary whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Organisation Tab ──────────────────────────────────────────────────
function OrgTab() {
  const { user, organization } = useSelector(s => s.auth);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/leads/stats'),
      api.get('/deals/stats'),
    ]).then(([ls, ds]) => {
      setStats({
        leads: ls.status === 'fulfilled' ? ls.value.data.data : null,
        deals: ds.status === 'fulfilled' ? ds.value.data.data : null,
      });
    });
  }, []);

  const planColors = { free:'text-text-secondary', trial:'text-warning', professional:'text-success', enterprise:'text-primary' };

  return (
    <div className="space-y-5">
      {/* Org overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 size={18} className="text-primary" />
            </div>
            <div>
              <p className="font-display font-semibold text-text-primary">{organization?.name || 'My Organization'}</p>
              <p className="text-text-secondary text-xs capitalize">{organization?.industry?.replace('_',' ') || 'Technology'}</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {[
              ['Plan', <span className={`font-semibold capitalize ${planColors[organization?.subscription?.plan] || 'text-text-secondary'}`}>{organization?.subscription?.plan || 'Free'}</span>],
              ['Status', <span className="text-success font-semibold capitalize">{organization?.subscription?.status || 'Active'}</span>],
              ['Size', organization?.size || 'Not set'],
              ['Currency', organization?.settings?.currency || 'INR'],
              ['Timezone', organization?.settings?.timezone || 'Asia/Kolkata'],
            ].map(([k,v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-text-secondary">{k}</span>
                <span className="text-text-primary">{v}</span>
              </div>
            ))}
          </div>
          <Link to="/app/settings?tab=organization" className="btn-secondary text-xs w-full mt-4 text-center block">
            Manage Organization
          </Link>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <BarChart3 size={18} className="text-success" />
            </div>
            <p className="font-display font-semibold text-text-primary">Usage Overview</p>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Leads',      icon: Target,    color: 'text-primary',  bg: 'bg-primary/10'  },
              { label: 'Customers',  icon: UserCheck, color: 'text-success',  bg: 'bg-success/10'  },
              { label: 'Deals',      icon: DollarSign,color: 'text-warning',  bg: 'bg-warning/10'  },
              { label: 'Activities', icon: Activity,  color: 'text-purple-600',bg:'bg-purple-50'   },
            ].map(({ label, icon: Icon, color, bg }) => (
              <div key={label} className="flex items-center gap-3 p-2.5 rounded-[var(--radius)] bg-background">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${bg}`}>
                  <Icon size={14} className={color} />
                </div>
                <span className="text-sm font-medium text-text-primary flex-1">{label}</span>
                <span className="text-xs text-text-secondary">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="section-title">Team Members</p>
          <span className="text-xs text-text-secondary">Manage in Settings</span>
        </div>
        <div className="flex items-center gap-3 p-3 bg-background rounded-[var(--radius)] border border-border">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1">
            <p className="font-medium text-text-primary text-sm">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-text-secondary">{user?.email}</p>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium capitalize">
            {user?.role?.replace('_',' ')}
          </span>
        </div>
        <p className="text-xs text-text-secondary mt-3 text-center">
          Additional user management available in Enterprise plan.{' '}
          <a href="#" className="text-primary hover:underline">Upgrade</a>
        </p>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────
const TABS = [
  { key: 'overview',    label: 'Overview',     icon: BarChart3  },
  { key: 'audit',       label: 'Audit Logs',   icon: Shield     },
  { key: 'organization',label: 'Organization', icon: Building2  },
];

export default function DashboardPage() {
  const { user } = useSelector(s => s.auth);
  const [tab, setTab]         = useState('overview');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [sources, setSources] = useState([]);
  const [funnel,  setFunnel]  = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dash, rev, src, fun] = await Promise.allSettled([
          api.get('/analytics/dashboard'),
          api.get('/analytics/revenue?period=12'),
          api.get('/analytics/lead-sources'),
          api.get('/analytics/pipeline-funnel'),
        ]);
        if (dash.status === 'fulfilled') { setMetrics(dash.value.data.data.metrics); setActivities(dash.value.data.data.recentActivities || []); }
        if (rev.status  === 'fulfilled') setRevenue(rev.value.data.data || []);
        if (src.status  === 'fulfilled') setSources(src.value.data.data || []);
        if (fun.status  === 'fulfilled') setFunnel(fun.value.data.data || []);
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const fmt = (n) => { if (!n) return '0'; if (n >= 10000000) return `₹${(n/10000000).toFixed(1)}Cr`; if (n >= 100000) return `₹${(n/100000).toFixed(1)}L`; if (n >= 1000) return `₹${(n/1000).toFixed(0)}K`; return `₹${n}`; };
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">{greeting}, {user?.firstName}!</h2>
          <p className="text-text-secondary text-sm mt-0.5">{new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/ai" className="btn-secondary text-sm"><Sparkles size={15} /> AI Suite</Link>
          <Link to="/app/leads" className="btn-primary text-sm"><Target size={15} /> Add Lead</Link>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-border overflow-x-auto scrollbar-hide">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all shrink-0 border-b-2 ${tab === key ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard title="Total Leads"    value={loading ? '—' : (metrics?.totalLeads ?? 0)}           numericValue={metrics?.totalLeads ?? 0}                                       sub={metrics ? `+${metrics.leadsThisMonth} this month` : null} trend="up"      icon={Users}      iconBg="bg-primary/10 text-primary"  loading={loading} />
            <KPICard title="Customers"      value={loading ? '—' : (metrics?.totalCustomers ?? 0)}       numericValue={metrics?.totalCustomers ?? 0}                                   sub={metrics ? `+${metrics.customersThisMonth} this month` : null} trend="up" icon={UserCheck}  iconBg="bg-success/10 text-success"  loading={loading} />
            <KPICard title="Pipeline Value" value={loading ? '—' : fmt(metrics?.totalPipeline)}          numericValue={metrics?.totalPipeline ?? 0} format={fmt}                       sub={metrics ? `${metrics.activeDeals} open deals` : null}           trend="up" icon={DollarSign} iconBg="bg-warning/10 text-warning"  loading={loading} />
            <KPICard title="Win Rate"       value={loading ? '—' : `${metrics?.conversionRate ?? 0}%`}   numericValue={metrics?.conversionRate ?? 0} format={v => `${v}%`}             sub="Closed won vs lost"                                             trend={metrics?.conversionRate > 30 ? 'up' : 'neutral'} icon={TrendingUp} iconBg="bg-purple-50 text-purple-600" loading={loading} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div><h3 className="section-title">Revenue Trend</h3><p className="text-text-secondary text-xs mt-0.5">Last 12 months closed deals</p></div>
                {metrics?.wonRevenue > 0 && <span className="text-success text-sm font-semibold">{fmt(metrics.wonRevenue)} won</span>}
              </div>
              {revenue.length === 0 && !loading ? (
                <div className="h-52 flex flex-col items-center justify-center text-text-secondary text-sm gap-2">
                  <TrendingUp size={32} className="opacity-30" /><p>Close deals to see revenue trends</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={revenue} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                    <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2B4A6E" stopOpacity={0.15}/><stop offset="95%" stopColor="#2B4A6E" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" tick={{ fontSize:11, fill:'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize:11, fill:'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 100000 ? `${(v/100000).toFixed(0)}L` : v} />
                    <Tooltip content={<Tooltip_ />} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2B4A6E" strokeWidth={2} fill="url(#rg)" dot={false} activeDot={{ r:4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card p-5">
              <h3 className="section-title mb-1">Lead Sources</h3>
              <p className="text-text-secondary text-xs mb-4">Where leads come from</p>
              {sources.length === 0 ? (
                <div className="h-52 flex flex-col items-center justify-center text-text-secondary text-sm gap-2"><Users size={32} className="opacity-30" /><p>Add leads to see sources</p></div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={sources} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                        {sources.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v,n) => [v,n]} contentStyle={{ fontSize:12, borderRadius:8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1 mt-2">
                    {sources.slice(0,4).map((s,i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i%COLORS.length] }} /><span className="text-text-secondary capitalize truncate">{(s._id||'Unknown').replace('_',' ')}</span></div>
                        <span className="font-medium text-text-primary">{s.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Pipeline + Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div><h3 className="section-title">Pipeline Funnel</h3><p className="text-text-secondary text-xs mt-0.5">Deals by stage</p></div>
                <Link to="/app/pipeline" className="text-primary text-xs flex items-center gap-1 hover:gap-2 transition-all">View <ArrowRight size={12} /></Link>
              </div>
              {funnel.every(f=>f.count===0) ? (
                <div className="h-44 flex flex-col items-center justify-center text-text-secondary text-sm gap-2"><DollarSign size={32} className="opacity-30" /><Link to="/app/pipeline" className="text-primary text-xs hover:underline">Add your first deal →</Link></div>
              ) : (
                <div className="space-y-2">
                  {funnel.map((f,i) => {
                    const max = Math.max(...funnel.map(x=>x.count),1);
                    const pct = Math.round((f.count/max)*100);
                    const colors = ['bg-primary','bg-blue-400','bg-warning','bg-orange-500','bg-success'];
                    return (
                      <div key={f.stage}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-text-secondary capitalize">{f.stage?.replace('_',' ')}</span>
                          <span className="font-medium text-text-primary">{f.count} deals</span>
                        </div>
                        <div className="h-6 bg-background rounded-lg overflow-hidden">
                          <div className={`h-full ${colors[i%colors.length]} rounded-lg transition-all duration-700 flex items-center justify-end pr-2`} style={{ width:`${Math.max(pct,5)}%` }}>
                            {f.value > 0 && <span className="text-white text-[10px] font-medium whitespace-nowrap">₹{(f.value/100000).toFixed(0)}L</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div><h3 className="section-title">Recent Activities</h3><p className="text-text-secondary text-xs mt-0.5">Latest interactions</p></div>
                <Link to="/app/activities" className="text-primary text-xs flex items-center gap-1 hover:gap-2 transition-all">View All <ArrowRight size={12} /></Link>
              </div>
              {loading ? (
                <div className="space-y-3 animate-pulse">{Array.from({length:4}).map((_,i) => <div key={i} className="flex gap-3"><div className="w-8 h-8 rounded-lg bg-border shrink-0" /><div className="flex-1 space-y-1.5"><div className="h-3.5 bg-border rounded w-3/4" /><div className="h-3 bg-border rounded w-1/2" /></div></div>)}</div>
              ) : activities.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-text-secondary text-sm gap-2"><Activity size={32} className="opacity-30" /><Link to="/app/activities" className="text-primary text-xs hover:underline">Log your first activity →</Link></div>
              ) : (
                <div className="space-y-1">
                  {activities.slice(0,6).map((a,i) => {
                    const Icon = ACT_ICONS[a.type] || Activity;
                    const typeColors = { call:'bg-primary/10 text-primary', email:'bg-success/10 text-success', meeting:'bg-warning/10 text-warning', task:'bg-danger/10 text-danger', note:'bg-border text-text-secondary' };
                    return (
                      <div key={i} className="flex items-center gap-3 p-2.5 rounded-[var(--radius)] hover:bg-background transition-colors">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${typeColors[a.type] || typeColors.note}`}><Icon size={14} /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-text-primary font-medium truncate">{a.title}</p>
                          <p className="text-xs text-text-secondary">{new Date(a.createdAt||Date.now()).toLocaleDateString()}</p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 capitalize ${a.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>{a.status || 'planned'}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label:'Add Lead',      to:'/app/leads',      icon:Users,      color:'text-primary',   bg:'bg-primary/8'  },
                { label:'Log Activity',  to:'/app/activities', icon:Phone,       color:'text-success',   bg:'bg-success/8'  },
                { label:'View Pipeline', to:'/app/pipeline',   icon:DollarSign,  color:'text-warning',   bg:'bg-warning/8'  },
                { label:'AI Suite',      to:'/app/ai',         icon:Sparkles,    color:'text-purple-600',bg:'bg-purple-50'  },
              ].map(({ label, to, icon: Icon, color, bg }) => (
                <Link key={to} to={to} className={`flex flex-col items-center gap-2 p-4 rounded-[var(--radius)] ${bg} hover:opacity-80 transition-all`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} ${bg} group-hover:scale-110 transition-transform`}><Icon size={20} /></div>
                  <span className={`text-sm font-medium ${color}`}>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'audit'        && <AuditLogsTab />}
      {tab === 'organization' && <OrgTab />}
    </div>
  );
}
