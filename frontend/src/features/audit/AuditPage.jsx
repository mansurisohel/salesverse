import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, RefreshCw, Filter, User, Calendar } from 'lucide-react';
import { auditAPI } from '../../services/api/index';
import toast from 'react-hot-toast';

const ACTION_COLORS = {
  LOGIN: 'badge-green', LOGOUT: 'badge-gray', REGISTER: 'badge-blue',
  PROFILE_UPDATE: 'badge-blue', PASSWORD_CHANGE: 'badge-yellow',
  LEAD_CREATE: 'badge-green', LEAD_UPDATE: 'badge-blue', LEAD_DELETE: 'badge-red',
  CUSTOMER_CREATE: 'badge-green', CUSTOMER_UPDATE: 'badge-blue', CUSTOMER_DELETE: 'badge-red',
  DEAL_CREATE: 'badge-green', DEAL_UPDATE: 'badge-blue', DEAL_DELETE: 'badge-red',
  DEAL_STAGE_CHANGE: 'badge-purple', PREFERENCES_UPDATE: 'badge-gray',
  ACTIVITY_CREATE: 'badge-green', SETTINGS_UPDATE: 'badge-yellow',
};

const ACTION_LABELS = {
  LOGIN: 'Login', LOGOUT: 'Logout', REGISTER: 'Registered',
  PROFILE_UPDATE: 'Profile Updated', PASSWORD_CHANGE: 'Password Changed',
  LEAD_CREATE: 'Lead Created', LEAD_UPDATE: 'Lead Updated', LEAD_DELETE: 'Lead Deleted',
  CUSTOMER_CREATE: 'Customer Created', CUSTOMER_UPDATE: 'Customer Updated', CUSTOMER_DELETE: 'Customer Deleted',
  DEAL_CREATE: 'Deal Created', DEAL_UPDATE: 'Deal Updated', DEAL_DELETE: 'Deal Deleted',
  DEAL_STAGE_CHANGE: 'Stage Changed', PREFERENCES_UPDATE: 'Prefs Updated',
  ACTIVITY_CREATE: 'Activity Created', SETTINGS_UPDATE: 'Settings Updated',
};

function SkeletonRow() {
  return (
    <tr>
      {[...Array(5)].map((_, i) => (
        <td key={i} className="table-cell">
          <div className="h-4 skeleton rounded w-24" />
        </td>
      ))}
    </tr>
  );
}

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [filters, setFilters] = useState({ action: '', entityType: '' });

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 30, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await auditAPI.getLogs(params);
      setLogs(data.data.logs);
      setPagination(data.data.pagination);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLogs(1); }, [fetchLogs]);

  const formatTime = (dt) => {
    const d = new Date(dt);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="page-title">Audit Logs</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>
            Track all actions across your CRM — {pagination.total.toLocaleString()} events
          </p>
        </div>
        <button onClick={() => fetchLogs(pagination.page)} className="btn-secondary gap-2">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2" style={{ color: 'var(--text-2)' }}>
          <Filter size={15} />
          <span className="text-sm font-medium">Filter:</span>
        </div>
        <select
          className="input sm:w-48"
          value={filters.action}
          onChange={e => setFilters(f => ({ ...f, action: e.target.value }))}
        >
          <option value="">All Actions</option>
          {Object.keys(ACTION_LABELS).map(a => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
        </select>
        <select
          className="input sm:w-40"
          value={filters.entityType}
          onChange={e => setFilters(f => ({ ...f, entityType: e.target.value }))}
        >
          <option value="">All Types</option>
          {['User','Lead','Customer','Deal','Activity','Auth'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-scroll">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="table-header">User</th>
                <th className="table-header">Action</th>
                <th className="table-header">Type</th>
                <th className="table-header">IP Address</th>
                <th className="table-header">Time</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
                : logs.length === 0
                ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12">
                      <ClipboardList size={32} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
                      <p style={{ color: 'var(--text-2)' }}>No audit logs found</p>
                    </td>
                  </tr>
                )
                : logs.map((log) => (
                  <tr key={log._id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <User size={12} className="text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm" style={{ color: 'var(--text-1)' }}>
                            {log.userId ? `${log.userId.firstName} ${log.userId.lastName}` : 'System'}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-2)' }}>
                            {log.userId?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={ACTION_COLORS[log.action] || 'badge-gray'}>
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="badge-gray">{log.entityType}</span>
                    </td>
                    <td className="table-cell font-mono text-xs" style={{ color: 'var(--text-2)' }}>
                      {log.ipAddress || '—'}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
                        <Calendar size={12} />
                        <span className="text-xs">{formatTime(log.createdAt)}</span>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-xs" style={{ color: 'var(--text-2)' }}>
              Page {pagination.page} of {pagination.pages} — {pagination.total} total
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fetchLogs(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => fetchLogs(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
