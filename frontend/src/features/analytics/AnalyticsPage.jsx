import { useState, useEffect } from 'react';
import { BarChart, Bar, AreaChart, Area, ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { analyticsAPI } from '../../services/api';
import { TrendingUp, TrendingDown, RefreshCw, DollarSign, Wallet, PiggyBank } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#2B4A6E','#10B981','#F59E0B','#EF4444','#3F7268','#0891B2'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-xl p-3 shadow-modal text-xs">
      <p className="font-medium text-text-primary mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 999 ? `₹${(p.value/100000).toFixed(1)}L` : p.value}</p>
      ))}
    </div>
  );
};

function ChartCard({ title, subtitle, children, loading }) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="section-title">{title}</h3>
        {subtitle && <p className="text-text-secondary text-xs mt-0.5">{subtitle}</p>}
      </div>
      {loading ? (
        <div className="h-[240px] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : children}
    </div>
  );
}

export default function AnalyticsPage() {
  const [revenue, setRevenue] = useState([]);
  const [sources, setSources] = useState([]);
  const [funnel, setFunnel] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(12);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [rev, src, fun, dash, fin] = await Promise.allSettled([
        analyticsAPI.getRevenue(period),
        analyticsAPI.getLeadSources(),
        analyticsAPI.getPipelineFunnel(),
        analyticsAPI.getDashboard(),
        analyticsAPI.getFinancials(6),
      ]);
      if (rev.status === 'fulfilled') setRevenue(rev.value.data.data || []);
      if (src.status === 'fulfilled') setSources(src.value.data.data || []);
      if (fun.status === 'fulfilled') setFunnel(fun.value.data.data || []);
      if (dash.status === 'fulfilled') setDashboard(dash.value.data.data);
      if (fin.status === 'fulfilled') setFinancials(fin.value.data.data);
    } catch { toast.error('Failed to load analytics'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [period]);

  const fmt = (v) => v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`;

  const kpis = dashboard ? [
    { label: 'Total Leads',      value: dashboard.metrics?.totalLeads ?? 0 },
    { label: 'Total Customers',  value: dashboard.metrics?.totalCustomers ?? 0 },
    { label: 'Pipeline Value',   value: fmt(dashboard.metrics?.totalPipeline || 0) },
    { label: 'Win Rate',         value: `${dashboard.metrics?.conversionRate ?? 0}%` },
  ] : [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">Analytics</h2>
          <p className="text-text-secondary text-sm mt-0.5">Performance insights across your CRM</p>
        </div>
        <div className="flex gap-2">
          {[3, 6, 12].map(p => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${period === p ? 'bg-primary text-white border-primary' : 'border-border text-text-secondary hover:bg-background'}`}>
              {p}M
            </button>
          ))}
          <button onClick={fetchAll} disabled={loading} className="btn-secondary text-xs"><RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh</button>
        </div>
      </div>

      {/* KPI summary */}
      {kpis.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {kpis.map(k => (
            <div key={k.label} className="card p-4 text-center">
              <p className="font-metric text-2xl font-bold text-primary">{k.value}</p>
              <p className="text-xs text-text-secondary mt-1">{k.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Profit / Loss summary */}
      {financials && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-success/10 text-success flex items-center justify-center"><DollarSign size={14} /></div>
              <p className="text-xs text-text-secondary font-medium">Revenue (6mo)</p>
            </div>
            <p className="font-metric text-xl font-bold text-text-primary">{fmt(financials.totalRevenue)}</p>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-danger/10 text-danger flex items-center justify-center"><Wallet size={14} /></div>
              <p className="text-xs text-text-secondary font-medium">Expenses (6mo)</p>
            </div>
            <p className="font-metric text-xl font-bold text-text-primary">{fmt(financials.totalExpenses)}</p>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${financials.netProfit >= 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}><PiggyBank size={14} /></div>
              <p className="text-xs text-text-secondary font-medium">{financials.netProfit >= 0 ? 'Net Profit' : 'Net Loss'}</p>
            </div>
            <p className={`font-metric text-xl font-bold ${financials.netProfit >= 0 ? 'text-success' : 'text-danger'}`}>
              {financials.netProfit >= 0 ? fmt(financials.netProfit) : `-${fmt(Math.abs(financials.netProfit))}`}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">{financials.profitMargin}% margin</p>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${financials.revenueGrowth >= 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                {financials.revenueGrowth >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              </div>
              <p className="text-xs text-text-secondary font-medium">MoM Growth</p>
            </div>
            <p className={`font-metric text-xl font-bold ${financials.revenueGrowth >= 0 ? 'text-success' : 'text-danger'}`}>
              {financials.revenueGrowth >= 0 ? '+' : ''}{financials.revenueGrowth}%
            </p>
          </div>
        </div>
      )}

      {/* Revenue vs Expenses trend */}
      <ChartCard title="Revenue vs Expenses" subtitle="Last 6 months — profit is the gap between the two lines" loading={loading}>
        {!financials || financials.trend.every(m => m.revenue === 0 && m.expenses === 0) ? (
          <div className="h-[220px] flex items-center justify-center text-text-secondary text-sm">No financial data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={financials.trend} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 100000 ? `${(v/100000).toFixed(0)}L` : v} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="expenses" name="Expenses" fill="#EF4444" fillOpacity={0.25} radius={[4,4,0,0]} />
              <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="profit" name="Profit" stroke="#2B4A6E" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 2.5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </ChartCard>


      {/* Revenue + Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" style={{gridTemplateColumns: "repeat(3, 1fr)"}}>
        <div className="lg:col-span-2">
        <ChartCard title="Revenue Trend" subtitle={`Last ${period} months — closed won deals`} loading={loading} className="lg:col-span-2">
          <div className="lg:col-span-2">
            {revenue.length === 0 ? (
              <div className="h-[240px] flex flex-col items-center justify-center text-text-secondary gap-2">
                <TrendingUp size={32} className="opacity-30" />
                <p className="text-sm">No closed deals in this period</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={revenue} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2B4A6E" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2B4A6E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 100000 ? `${(v/100000).toFixed(0)}L` : v} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2B4A6E" strokeWidth={2} fill="url(#revGrad2)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>
        </div>

        <ChartCard title="Lead Sources" subtitle="Distribution by channel" loading={loading}>
          {sources.length === 0 ? (
            <div className="h-[240px] flex items-center justify-center text-text-secondary text-sm">No leads yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={sources} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={65} innerRadius={30}>
                    {sources.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-1">
                {sources.slice(0, 5).map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-text-secondary capitalize">{(s._id || 'Unknown').replace('_', ' ')}</span>
                    </div>
                    <span className="font-medium text-text-primary">{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </ChartCard>
      </div>

      {/* Pipeline Funnel + Deals Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Pipeline Funnel" subtitle="Deals count by stage" loading={loading}>
          {funnel.every(f => f.count === 0) ? (
            <div className="h-[200px] flex items-center justify-center text-text-secondary text-sm">No deals in pipeline</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={funnel} layout="vertical" margin={{ left: 20, right: 20, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={s => s.replace('_', ' ')} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Deals" radius={[0, 4, 4, 0]}>
                  {funnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Pipeline Value by Stage" subtitle="Deal value distribution (₹)" loading={loading}>
          {funnel.every(f => f.value === 0) ? (
            <div className="h-[200px] flex items-center justify-center text-text-secondary text-sm">No deal values set</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={funnel} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="stage" tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={s => s.replace('_',' ').slice(0,8)} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 100000 ? `${(v/100000).toFixed(0)}L` : v} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Value" radius={[4,4,0,0]}>
                  {funnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
