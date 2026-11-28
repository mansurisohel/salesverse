import { useState, useEffect } from 'react';
import { Plus, DollarSign, TrendingUp, Edit2, Trash2 } from 'lucide-react';
import { dealsAPI } from '../../services/api';
import { StatusBadge, Modal } from '../../components/ui';
import DealForm from './DealForm';
import toast from 'react-hot-toast';

const STAGES = [
  { key: 'prospecting',   label: 'Prospecting',   color: 'border-t-slate-400' },
  { key: 'qualification', label: 'Qualification',  color: 'border-t-blue-400' },
  { key: 'proposal',      label: 'Proposal',       color: 'border-t-warning' },
  { key: 'negotiation',   label: 'Negotiation',    color: 'border-t-orange-500' },
  { key: 'closed_won',    label: 'Closed Won',     color: 'border-t-success' },
  { key: 'closed_lost',   label: 'Closed Lost',    color: 'border-t-danger' },
];

function DealCard({ deal, onEdit, onDelete }) {
  const fmt = (n) => n >= 100000 ? `₹${(n/100000).toFixed(1)}L` : `₹${(n/1000).toFixed(0)}K`;
  const isOverdue = deal.expectedCloseDate && new Date(deal.expectedCloseDate) < new Date() && !['closed_won','closed_lost'].includes(deal.stage);
  return (
    <div className="bg-surface border border-border rounded-[var(--radius)] p-3 shadow-card hover:shadow-card-hover transition-all group cursor-pointer" onClick={() => onEdit(deal)}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-medium text-text-primary text-sm leading-snug flex-1">{deal.title}</p>
        <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          <button onClick={() => onEdit(deal)} className="p-1 rounded hover:bg-primary/10 text-primary"><Edit2 size={12} /></button>
          <button onClick={() => onDelete(deal._id)} className="p-1 rounded hover:bg-danger/10 text-danger"><Trash2 size={12} /></button>
        </div>
      </div>
      {deal.customerId && (
        <p className="text-xs text-text-secondary mb-2 truncate">
          {deal.customerId.firstName} {deal.customerId.lastName}
          {deal.customerId.company && ` · ${deal.customerId.company}`}
        </p>
      )}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-primary text-sm">{fmt(deal.value || 0)}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${deal.probability >= 70 ? 'bg-success/10 text-success' : deal.probability >= 40 ? 'bg-warning/10 text-warning' : 'bg-border text-text-secondary'}`}>
          {deal.probability}%
        </span>
      </div>
      {deal.expectedCloseDate && (
        <p className={`text-xs mt-1.5 ${isOverdue ? 'text-danger font-medium' : 'text-text-secondary'}`}>
          {isOverdue ? '⚠ ' : ''}Close: {new Date(deal.expectedCloseDate).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}

export default function PipelinePage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editDeal, setEdit] = useState(null);
  const [defaultStage, setDefaultStage] = useState('prospecting');

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const { data } = await dealsAPI.getPipeline();
      setDeals(data.data?.deals || data.data || []);
    } catch { toast.error('Failed to load pipeline'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDeals(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this deal?')) return;
    try { await dealsAPI.delete(id); toast.success('Deal deleted'); fetchDeals(); }
    catch { toast.error('Failed to delete deal'); }
  };

  const handleEdit = (deal) => { setEdit(deal); setShowForm(true); };
  const handleAddInStage = (stage) => { setEdit(null); setDefaultStage(stage); setShowForm(true); };
  const handleSaved = () => { setShowForm(false); setEdit(null); fetchDeals(); };

  const fmt = (n) => n >= 10000000 ? `₹${(n/10000000).toFixed(1)}Cr` : n >= 100000 ? `₹${(n/100000).toFixed(1)}L` : `₹${(n/1000).toFixed(0)}K`;
  const totalPipeline = deals.filter(d => !['closed_won','closed_lost'].includes(d.stage)).reduce((s, d) => s + (d.value || 0), 0);
  const wonValue = deals.filter(d => d.stage === 'closed_won').reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">Sales Pipeline</h2>
          <p className="text-text-secondary text-sm mt-0.5">{deals.filter(d => !['closed_won','closed_lost'].includes(d.stage)).length} open deals · {fmt(totalPipeline)} in pipeline</p>
        </div>
        <div className="flex gap-2">
          <div className="card px-3 py-2 flex items-center gap-2 text-sm">
            <TrendingUp size={14} className="text-success" />
            <span className="font-medium text-success">{fmt(wonValue)} won</span>
          </div>
          <button onClick={() => { setEdit(null); setDefaultStage('prospecting'); setShowForm(true); }} className="btn-primary">
            <Plus size={16} /> Add Deal
          </button>
        </div>
      </div>

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {STAGES.map(stage => {
            const stageDeals = deals.filter(d => d.stage === stage.key);
            const stageValue = stageDeals.reduce((s, d) => s + (d.value || 0), 0);
            return (
              <div key={stage.key} className="w-64 shrink-0">
                {/* Stage header */}
                <div className={`card p-3 mb-3 border-t-4 ${stage.color}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display font-semibold text-text-primary text-sm">{stage.label}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{stageDeals.length} deals · {stageValue > 0 ? fmt(stageValue) : '—'}</p>
                    </div>
                    <button onClick={() => handleAddInStage(stage.key)} className="w-6 h-6 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 flex items-center justify-center transition-colors">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* Deal cards */}
                <div className="space-y-2.5 min-h-[200px]">
                  {loading ? (
                    Array.from({length: 2}).map((_, i) => (
                      <div key={i} className="card p-3 animate-pulse space-y-2">
                        <div className="h-4 bg-border rounded w-3/4" />
                        <div className="h-3 bg-border rounded w-1/2" />
                        <div className="h-3 bg-border rounded w-1/3" />
                      </div>
                    ))
                  ) : stageDeals.length === 0 ? (
                    <div className="border-2 border-dashed border-border rounded-[var(--radius)] p-4 text-center text-text-secondary/50 text-xs">
                      Drop deals here
                    </div>
                  ) : stageDeals.map(deal => (
                    <DealCard key={deal._id} deal={deal} onEdit={handleEdit} onDelete={handleDelete} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEdit(null); }} title={editDeal ? 'Edit Deal' : 'Add Deal'} size="lg">
        <DealForm deal={editDeal} defaultStage={defaultStage} onSaved={handleSaved} onCancel={() => { setShowForm(false); setEdit(null); }} />
      </Modal>
    </div>
  );
}
