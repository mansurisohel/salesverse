import { useState, useEffect } from 'react';
import { dealsAPI, customersAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STAGES = ['prospecting','qualification','proposal','negotiation','closed_won','closed_lost'];
const STAGE_PROB = { prospecting:10, qualification:25, proposal:50, negotiation:75, closed_won:100, closed_lost:0 };

export default function DealForm({ deal, defaultStage = 'prospecting', onSaved, onCancel }) {
  const [form, setForm] = useState({
    title:              deal?.title              || '',
    value:              deal?.value              || '',
    stage:              deal?.stage              || defaultStage,
    probability:        deal?.probability        ?? STAGE_PROB[defaultStage],
    customerId:         deal?.customerId?._id    || deal?.customerId || '',
    expectedCloseDate:  deal?.expectedCloseDate  ? new Date(deal.expectedCloseDate).toISOString().split('T')[0] : '',
    description:        deal?.description        || '',
  });
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    customersAPI.getAll({ limit: 100 }).then(({ data }) => setCustomers(data.data?.customers || [])).catch(() => {});
  }, []);

  const handleStageChange = (stage) => setForm(f => ({ ...f, stage, probability: STAGE_PROB[stage] ?? f.probability }));

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error('Deal title is required'); return; }
    if (!form.value || form.value <= 0) { toast.error('Deal value must be greater than 0'); return; }
    setLoading(true);
    try {
      if (deal) { await dealsAPI.update(deal._id, form); toast.success('Deal updated!'); }
      else       { await dealsAPI.create(form); toast.success('Deal created!'); }
      onSaved();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save deal'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div><label className="label">Deal Title *</label><input value={form.title} onChange={e => set('title', e.target.value)} className="input" placeholder="Enterprise CRM License — TCS" /></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">Value (₹) *</label><input type="number" value={form.value} onChange={e => set('value', e.target.value)} className="input" placeholder="500000" /></div>
        <div>
          <label className="label">Probability (%)</label>
          <div className="flex items-center gap-3">
            <input type="range" min="0" max="100" step="5" value={form.probability} onChange={e => set('probability', Number(e.target.value))} className="flex-1 accent-primary" />
            <span className="font-medium text-primary w-10 text-sm text-right">{form.probability}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Stage</label>
          <select value={form.stage} onChange={e => handleStageChange(e.target.value)} className="input">
            {STAGES.map(s => <option key={s} value={s} className="capitalize">{s.replace('_',' ')}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Expected Close Date</label>
          <input type="date" value={form.expectedCloseDate} onChange={e => set('expectedCloseDate', e.target.value)} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Customer</label>
        <select value={form.customerId} onChange={e => set('customerId', e.target.value)} className="input">
          <option value="">Select customer (optional)</option>
          {customers.map(c => <option key={c._id} value={c._id}>{c.firstName} {c.lastName} {c.company ? `· ${c.company}` : ''}</option>)}
        </select>
      </div>

      <div><label className="label">Description</label><textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} className="input resize-none" placeholder="Deal notes and context..." /></div>

      <div className="flex gap-3 pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">{loading ? 'Saving...' : deal ? 'Update Deal' : 'Create Deal'}</button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  );
}
