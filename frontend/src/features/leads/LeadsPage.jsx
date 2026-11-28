import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Sparkles, Trash2, Edit2, Users, Filter } from 'lucide-react';
import { leadsAPI } from '../../services/api';
import { StatusBadge, AIScoreBadge, EmptyState, Pagination, Modal, Avatar } from '../../components/ui';
import LeadForm from './LeadForm';
import { useDebounce } from '../../hooks';
import toast from 'react-hot-toast';

const SOURCE_LABELS = { website:'Website', referral:'Referral', social_media:'Social Media', email_campaign:'Email Campaign', cold_call:'Cold Call', trade_show:'Trade Show', other:'Other' };

export default function LeadsPage() {
  const [leads, setPagData]       = useState({ leads: [], pagination: { page:1, total:0, limit:20 } });
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [status, setStatus]       = useState('');
  const [source, setSource]       = useState('');
  const [page, setPage]           = useState(1);
  const [showForm, setShowForm]   = useState(false);
  const [editLead, setEdit]       = useState(null);
  const [scoring, setScoring]     = useState(null);
  const debouncedSearch           = useDebounce(search, 400);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (status) params.status = status;
      if (source) params.source = source;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await leadsAPI.getAll(params);
      setPagData(data.data || { leads: [], pagination: { page:1, total:0, limit:20 } });
    } catch { toast.error('Failed to load leads'); }
    finally { setLoading(false); }
  }, [page, status, source, debouncedSearch]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { setPage(1); }, [status, source, debouncedSearch]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this lead?')) return;
    try { await leadsAPI.delete(id); toast.success('Lead deleted'); fetchLeads(); }
    catch { toast.error('Failed to delete lead'); }
  };

  const handleScore = async (id, e) => {
    e.stopPropagation();
    setScoring(id);
    try {
      await leadsAPI.score(id);
      toast.success('AI score updated!');
      fetchLeads();
    } catch { toast.error('Failed to score lead'); }
    finally { setScoring(null); }
  };

  const handleSaved = () => { setShowForm(false); setEdit(null); fetchLeads(); };
  const { leads: rows, pagination } = leads;

  const STATUS_OPTS = ['','new','contacted','qualified','unqualified','converted'];
  const SOURCE_OPTS = ['','website','referral','social_media','email_campaign','cold_call','trade_show','other'];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">Leads</h2>
          <p className="text-text-secondary text-sm mt-0.5">{pagination.total} total leads</p>
        </div>
        <button onClick={() => { setEdit(null); setShowForm(true); }} className="btn-primary">
          <Plus size={16} /> Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary/60" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, company..." className="input pl-9" />
        </div>
        <div className="flex gap-2">
          <select value={status} onChange={e => setStatus(e.target.value)} className="input w-36">
            {STATUS_OPTS.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase()+s.slice(1) : 'All Status'}</option>)}
          </select>
          <select value={source} onChange={e => setSource(e.target.value)} className="input w-36">
            {SOURCE_OPTS.map(s => <option key={s} value={s}>{s ? SOURCE_LABELS[s] || s : 'All Sources'}</option>)}
          </select>
          {(status || source || search) && (
            <button onClick={() => { setStatus(''); setSource(''); setSearch(''); }} className="btn-secondary text-xs px-3">Clear</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background border-b border-border">
              <tr>
                {['Lead','Company','Status','Source','AI Score','Actions'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({length:6}).map((_,i) => (
                    <tr key={i} className="animate-pulse">
                      {Array.from({length:6}).map((_,j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-border rounded" /></td>)}
                    </tr>
                  ))
                : rows.length === 0
                  ? <tr><td colSpan={6}>
                      <EmptyState icon={Users} title="No leads found"
                        description={search || status || source ? 'Try adjusting your filters.' : 'Add your first lead to get started.'}
                        action={!search && !status && !source ? <button onClick={() => setShowForm(true)} className="btn-primary"><Plus size={15} />Add Lead</button> : null}
                      />
                    </td></tr>
                  : rows.map(lead => (
                    <tr key={lead._id} className="hover:bg-background/60 transition-colors group cursor-pointer" onClick={() => { setEdit(lead); setShowForm(true); }}>
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <Avatar firstName={lead.firstName} lastName={lead.lastName} />
                          <div>
                            <p className="font-medium text-text-primary">{lead.firstName} {lead.lastName}</p>
                            <p className="text-xs text-text-secondary truncate max-w-[160px]">{lead.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="text-text-primary">{lead.company || '—'}</p>
                        {lead.title && <p className="text-xs text-text-secondary">{lead.title}</p>}
                      </td>
                      <td className="table-cell"><StatusBadge status={lead.status} /></td>
                      <td className="table-cell">
                        <span className="text-xs text-text-secondary capitalize">{SOURCE_LABELS[lead.source] || lead.source || '—'}</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <AIScoreBadge score={lead.aiScore} details={lead.aiScoreDetails} />
                          <button
                            onClick={(e) => handleScore(lead._id, e)}
                            disabled={scoring === lead._id}
                            className="p-1 rounded hover:bg-primary/10 text-primary transition-colors"
                            title="Recalculate AI score"
                          >
                            <Sparkles size={12} className={scoring === lead._id ? 'animate-spin' : ''} />
                          </button>
                        </div>
                      </td>
                      <td className="table-cell" onClick={e => e.stopPropagation()}>
                        <div className="flex gap-1">
                          <button onClick={() => { setEdit(lead); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Edit2 size={14} /></button>
                          <button onClick={() => handleDelete(lead._id)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
        <Pagination
          page={pagination.page}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEdit(null); }} title={editLead ? 'Edit Lead' : 'Add New Lead'} size="lg">
        <LeadForm lead={editLead} onSaved={handleSaved} onCancel={() => { setShowForm(false); setEdit(null); }} />
      </Modal>
    </div>
  );
}
