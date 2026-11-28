import { useState } from 'react';
import { customersAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function CustomerForm({ customer, onSaved, onCancel }) {
  const [form, setForm] = useState({
    firstName:      customer?.firstName      || '',
    lastName:       customer?.lastName       || '',
    email:          customer?.email          || '',
    phone:          customer?.phone          || '',
    company:        customer?.company        || '',
    industry:       customer?.industry       || '',
    lifecycleStage: customer?.lifecycleStage || 'active',
    totalSpend:     customer?.totalSpend     || '',
    notes:          customer?.notes          || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return; }
    if (!form.email.trim()) { toast.error('Email is required'); return; }
    setLoading(true);
    try {
      if (customer) { await customersAPI.update(customer._id, form); toast.success('Customer updated!'); }
      else          { await customersAPI.create(form); toast.success('Customer created!'); }
      onSaved();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">First Name *</label><input value={form.firstName} onChange={e => set('firstName', e.target.value)} className="input" placeholder="Priya" /></div>
        <div><label className="label">Last Name</label><input value={form.lastName} onChange={e => set('lastName', e.target.value)} className="input" placeholder="Sharma" /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">Email *</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" /></div>
        <div><label className="label">Phone</label><input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">Company</label><input value={form.company} onChange={e => set('company', e.target.value)} className="input" /></div>
        <div>
          <label className="label">Lifecycle Stage</label>
          <select value={form.lifecycleStage} onChange={e => set('lifecycleStage', e.target.value)} className="input">
            {['onboarding','active','at_risk','churned'].map(s => <option key={s} value={s} className="capitalize">{s.replace('_',' ')}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Industry</label>
          <select value={form.industry} onChange={e => set('industry', e.target.value)} className="input">
            <option value="">Select industry</option>
            {['technology','finance','healthcare','retail','manufacturing','education','other'].map(i => <option key={i} value={i} className="capitalize">{i}</option>)}
          </select>
        </div>
        <div><label className="label">Total Spend (₹)</label><input type="number" value={form.totalSpend} onChange={e => set('totalSpend', e.target.value)} className="input" placeholder="0" /></div>
      </div>
      <div><label className="label">Notes</label><textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} className="input resize-none" /></div>
      <div className="flex gap-3 pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">{loading ? 'Saving...' : customer ? 'Update Customer' : 'Add Customer'}</button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  );
}
