import { useState } from 'react';
import { leadsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const SOURCES = ['website','referral','social_media','email_campaign','cold_call','trade_show','other'];
const STATUSES = ['new','contacted','qualified','unqualified'];
const INDUSTRIES = ['technology','finance','healthcare','retail','manufacturing','education','real_estate','other'];

export default function LeadForm({ lead, onSaved, onCancel }) {
  const [form, setForm] = useState({
    firstName:      lead?.firstName      || '',
    lastName:       lead?.lastName       || '',
    email:          lead?.email          || '',
    phone:          lead?.phone          || '',
    company:        lead?.company        || '',
    title:          lead?.title          || '',
    industry:       lead?.industry       || '',
    source:         lead?.source         || 'website',
    status:         lead?.status         || 'new',
    priority:       lead?.priority       || 'medium',
    estimatedValue: lead?.estimatedValue || '',
    notes:          lead?.notes          || '',
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return; }
    if (!form.email.trim())     { toast.error('Email is required'); return; }
    setLoading(true);
    try {
      if (lead) {
        await leadsAPI.update(lead._id, form);
        toast.success('Lead updated!');
      } else {
        await leadsAPI.create(form);
        toast.success('Lead created!');
      }
      onSaved();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save lead');
    } finally { setLoading(false); }
  };

  const Field = ({ label, children }) => (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="First Name *">
          <input value={form.firstName} onChange={e => set('firstName', e.target.value)} className="input" placeholder="Arjun" />
        </Field>
        <Field label="Last Name">
          <input value={form.lastName} onChange={e => set('lastName', e.target.value)} className="input" placeholder="Mehta" />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Email *">
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" placeholder="arjun@company.com" />
        </Field>
        <Field label="Phone">
          <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" placeholder="+91 98765 43210" />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Company">
          <input value={form.company} onChange={e => set('company', e.target.value)} className="input" placeholder="Tata Consultancy Services" />
        </Field>
        <Field label="Job Title">
          <input value={form.title} onChange={e => set('title', e.target.value)} className="input" placeholder="VP of Sales" />
        </Field>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Field label="Status">
          <select value={form.status} onChange={e => set('status', e.target.value)} className="input">
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select value={form.priority} onChange={e => set('priority', e.target.value)} className="input">
            {['low','medium','high'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
          </select>
        </Field>
        <Field label="Source">
          <select value={form.source} onChange={e => set('source', e.target.value)} className="input">
            {SOURCES.map(s => <option key={s} value={s} className="capitalize">{s.replace('_',' ')}</option>)}
          </select>
        </Field>
        <Field label="Industry">
          <select value={form.industry} onChange={e => set('industry', e.target.value)} className="input">
            <option value="">Select</option>
            {INDUSTRIES.map(i => <option key={i} value={i} className="capitalize">{i.replace('_',' ')}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Estimated Value (₹)">
        <input type="number" value={form.estimatedValue} onChange={e => set('estimatedValue', e.target.value)} className="input" placeholder="500000" />
      </Field>

      <Field label="Notes">
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} className="input resize-none" placeholder="Key details about this lead..." />
      </Field>

      <div className="flex gap-3 pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
          {loading ? 'Saving...' : lead ? 'Update Lead' : 'Create Lead'}
        </button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  );
}
