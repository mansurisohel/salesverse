import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, Edit2, UserCheck, Building2 } from 'lucide-react';
import { customersAPI } from '../../services/api';
import { StatusBadge, EmptyState, Pagination, Modal, SkeletonRow, Avatar } from '../../components/ui';
import CustomerForm from './CustomerForm';
import { useDebounce } from '../../hooks';
import toast from 'react-hot-toast';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEdit] = useState(null);
  const debouncedSearch = useDebounce(search, 400);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (stageFilter) params.lifecycleStage = stageFilter;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await customersAPI.getAll(params);
      setCustomers(data.data?.customers || []);
      setPagination(data.data?.pagination || { page: 1, total: 0, limit: 20 });
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  }, [page, stageFilter, debouncedSearch]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    try { await customersAPI.delete(id); toast.success('Customer deleted'); fetchCustomers(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleSaved = () => { setShowForm(false); setEdit(null); fetchCustomers(); };

  const stages = ['onboarding','active','at_risk','churned'];
  const counts = stages.reduce((acc, s) => ({ ...acc, [s]: customers.filter(c => c.lifecycleStage === s).length }), {});

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">Customers</h2>
          <p className="text-text-secondary text-sm mt-0.5">{pagination.total} total accounts</p>
        </div>
        <button onClick={() => { setEdit(null); setShowForm(true); }} className="btn-primary">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* Stage filter chips */}
      <div className="flex gap-2 flex-wrap">
        {[{key:'',label:'All'}, {key:'active',label:'Active'}, {key:'onboarding',label:'Onboarding'}, {key:'at_risk',label:'At Risk'}, {key:'churned',label:'Churned'}].map(({ key, label }) => (
          <button key={key} onClick={() => { setStageFilter(key); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${stageFilter === key ? 'bg-primary text-white border-primary' : 'border-border bg-surface text-text-secondary hover:bg-background'}`}>
            {label}
            {key && counts[key] !== undefined && <span className="ml-1.5 opacity-70">{counts[key]}</span>}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card p-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary/60" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..." className="input pl-9" />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background border-b border-border">
              <tr>
                {['Customer','Company','Stage','Total Spend','Created','Actions'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? Array.from({length:6}).map((_,i) => <SkeletonRow key={i} cols={6} />) :
               customers.length === 0 ? (
                <tr><td colSpan={6}>
                  <EmptyState icon={UserCheck} title="No customers yet" description="Convert leads or add customers directly." action={<button onClick={() => setShowForm(true)} className="btn-primary"><Plus size={15} /> Add Customer</button>} />
                </td></tr>
               ) : customers.map(c => (
                <tr key={c._id} className="hover:bg-background/60 transition-colors group">
                  <td className="table-cell">
                    <div className="flex items-center gap-2.5">
                      <Avatar firstName={c.firstName} lastName={c.lastName} />
                      <div>
                        <p className="font-medium text-text-primary">{c.firstName} {c.lastName}</p>
                        <p className="text-xs text-text-secondary">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5">
                      <Building2 size={13} className="text-text-secondary/50 shrink-0" />
                      <span>{c.company || '—'}</span>
                    </div>
                  </td>
                  <td className="table-cell"><StatusBadge status={c.lifecycleStage} /></td>
                  <td className="table-cell font-medium text-primary">
                    {c.totalSpend > 0 ? `₹${(c.totalSpend/100000).toFixed(1)}L` : '—'}
                  </td>
                  <td className="table-cell text-text-secondary text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button onClick={() => { setEdit(c); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
               ))
              }
            </tbody>
          </table>
        </div>
        <Pagination page={pagination.page} total={pagination.total} limit={pagination.limit} onPageChange={setPage} />
      </div>

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEdit(null); }} title={editCustomer ? 'Edit Customer' : 'Add Customer'} size="lg">
        <CustomerForm customer={editCustomer} onSaved={handleSaved} onCancel={() => { setShowForm(false); setEdit(null); }} />
      </Modal>
    </div>
  );
}
