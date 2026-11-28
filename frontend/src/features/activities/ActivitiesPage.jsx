import { useState, useEffect, useCallback } from 'react';
import { Plus, Phone, Mail, Users, FileText, CheckSquare, Search, Trash2, Edit2 } from 'lucide-react';
import api from '../../services/api/axios';
import { EmptyState, Modal } from '../../components/ui';
import { useDebounce } from '../../hooks';
import toast from 'react-hot-toast';

const TYPE_ICONS  = { call: Phone, email: Mail, meeting: Users, note: FileText, task: CheckSquare };
const TYPE_COLORS = {
  call:    'bg-primary/10 text-primary border-primary/20',
  email:   'bg-success/10 text-success border-success/20',
  meeting: 'bg-warning/10 text-warning border-warning/20',
  note:    'bg-slate-100 text-slate-500 border-slate-200',
  task:    'bg-danger/10 text-danger border-danger/20',
};

function ActivityForm({ activity, onSaved, onCancel }) {
  const [form, setForm] = useState({
    type: activity?.type || 'call',
    title: activity?.title || '',
    description: activity?.description || '',
    status: activity?.status || 'planned',
    priority: activity?.priority || 'medium',
    dueDate: activity?.dueDate ? new Date(activity.dueDate).toISOString().split('T')[0] : '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setLoading(true);
    try {
      if (activity) {
        await api.put(`/activities/${activity._id}`, form);
        toast.success('Activity updated!');
      } else {
        await api.post('/activities', form);
        toast.success('Activity logged!');
      }
      onSaved();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Type</label>
          <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input">
            {Object.keys(TYPE_ICONS).map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="input">
            {['low','medium','high'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Title *</label>
        <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input" placeholder="e.g. Discovery call with Acme Corp" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="input resize-none" placeholder="Details about this activity..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Status</label>
          <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input">
            {['planned','completed','cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className="input" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
          {loading ? 'Saving...' : activity ? 'Update' : 'Log Activity'}
        </button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  );
}

function ActivityItem({ activity, onEdit, onDelete }) {
  const Icon = TYPE_ICONS[activity.type] || FileText;
  const isOverdue = activity.dueDate && new Date(activity.dueDate) < new Date() && activity.status !== 'completed';
  return (
    <div className="flex items-start gap-4 p-4 hover:bg-background/60 rounded-[var(--radius)] transition-colors group">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${TYPE_COLORS[activity.type] || TYPE_COLORS.note}`}>
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-text-primary text-sm truncate">{activity.title}</p>
            {activity.description && <p className="text-xs text-text-secondary mt-0.5 line-clamp-1">{activity.description}</p>}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => onEdit(activity)} className="p-1.5 rounded hover:bg-primary/10 text-primary transition-colors"><Edit2 size={13} /></button>
            <button onClick={() => onDelete(activity._id)} className="p-1.5 rounded hover:bg-danger/10 text-danger transition-colors"><Trash2 size={13} /></button>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${activity.status === 'completed' ? 'bg-success/10 text-success' : activity.status === 'cancelled' ? 'bg-border text-text-secondary' : 'bg-primary/10 text-primary'}`}>
            {activity.status}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${activity.priority === 'high' ? 'bg-danger/10 text-danger' : activity.priority === 'medium' ? 'bg-warning/10 text-warning' : 'bg-border text-text-secondary'}`}>
            {activity.priority}
          </span>
          {activity.dueDate && (
            <span className={`text-xs ${isOverdue ? 'text-danger font-medium' : 'text-text-secondary'}`}>
              {isOverdue ? '⚠ Overdue · ' : 'Due '}{new Date(activity.dueDate).toLocaleDateString()}
            </span>
          )}
          {activity.createdBy && (
            <span className="text-xs text-text-secondary/60">{activity.createdBy.firstName} {activity.createdBy.lastName}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch]         = useState('');
  const [showForm, setShowForm]     = useState(false);
  const [editActivity, setEdit]     = useState(null);
  const debouncedSearch = useDebounce(search, 400);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (typeFilter) params.type = typeFilter;
      const { data } = await api.get('/activities', { params });
      setActivities(data.data?.activities || []);
    } catch {
      toast.error('Failed to load activities');
    } finally { setLoading(false); }
  }, [typeFilter]);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this activity?')) return;
    try { await api.delete(`/activities/${id}`); toast.success('Deleted'); fetchActivities(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleEdit = (a) => { setEdit(a); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEdit(null); fetchActivities(); };

  const filtered = activities.filter(a =>
    !debouncedSearch ||
    a.title?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    a.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const types = ['call', 'email', 'meeting', 'note', 'task'];
  const counts = { total: activities.length, completed: activities.filter(a => a.status === 'completed').length };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">Activities</h2>
          <p className="text-text-secondary text-sm mt-0.5">{counts.total} logged · {counts.completed} completed</p>
        </div>
        <button onClick={() => { setEdit(null); setShowForm(true); }} className="btn-primary">
          <Plus size={16} /> Log Activity
        </button>
      </div>

      {/* Type filter chips */}
      <div className="flex gap-2 flex-wrap">
        {types.map(type => {
          const Icon = TYPE_ICONS[type];
          const count = activities.filter(a => a.type === type).length;
          return (
            <button key={type} onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${typeFilter === type ? TYPE_COLORS[type] : 'border-border bg-surface text-text-secondary hover:bg-background'}`}>
              <Icon size={12} /><span className="capitalize">{type}</span>
              <span className="font-mono">{count}</span>
            </button>
          );
        })}
        {typeFilter && <button onClick={() => setTypeFilter('')} className="text-xs text-text-secondary hover:text-text-primary px-2">✕ Clear</button>}
      </div>

      {/* Search */}
      <div className="card p-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary/60" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search activities..." className="input pl-9" />
        </div>
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-9 h-9 rounded-xl bg-border shrink-0" />
                <div className="flex-1 space-y-2"><div className="h-4 bg-border rounded w-3/4" /><div className="h-3 bg-border rounded w-1/2" /></div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={CheckSquare} title="No activities found" description="Log a call, meeting, email or task." action={<button onClick={() => setShowForm(true)} className="btn-primary"><Plus size={15} /> Log Activity</button>} />
        ) : (
          <div className="divide-y divide-border p-2">
            {filtered.map(a => <ActivityItem key={a._id} activity={a} onEdit={handleEdit} onDelete={handleDelete} />)}
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEdit(null); }} title={editActivity ? 'Edit Activity' : 'Log New Activity'}>
        <ActivityForm activity={editActivity} onSaved={handleSaved} onCancel={() => { setShowForm(false); setEdit(null); }} />
      </Modal>
    </div>
  );
}
