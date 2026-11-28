import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Building2, Mail, Phone, Globe, Users, MapPin, Edit3, Save, Loader2, CheckCircle } from 'lucide-react';
import api from '../../services/api/axios';
import toast from 'react-hot-toast';

const INDUSTRIES = ['Information Technology','BFSI','Healthcare','E-commerce','Manufacturing','Education','Real Estate','Telecom','FMCG','Logistics','Consulting','Media','Other'];
const SIZES = ['1-10','11-50','51-200','201-500','501-1000','1000+'];

export default function OrgPage() {
  const { organization, user } = useSelector(s => s.auth);
  const isAdmin = ['org_admin','super_admin'].includes(user?.role);

  const [form, setForm] = useState({ name:'', email:'', phone:'', website:'', industry:'', size:'', address:'' });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (organization) {
      setForm({ name: organization.name||'', email: organization.email||'', phone: organization.phone||'', website: organization.website||'', industry: organization.industry||'', size: organization.size||'', address: organization.address||'' });
    }
  }, [organization]);

  const save = async () => {
    setLoading(true);
    try {
      await api.put('/organizations/me', form);
      toast.success('Organisation updated!');
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const S = (k,v) => setForm(f => ({ ...f, [k]:v }));

  const STATS = [
    { label:'Total Users',  value: '5',  icon: Users,    color:'#2B4A6E' },
    { label:'Active Leads', value:'50+', icon: Users,    color:'#3F7268' },
    { label:'Plan',         value: organization?.subscription?.plan || 'Free', icon: CheckCircle, color:'#22C55E' },
    { label:'Status',       value: organization?.subscription?.status || 'Active', icon: CheckCircle, color:'#F59E0B' },
  ];

  return (
    <div className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 className="page-title">Organisation</h1>
          <p style={{ fontFamily:'Manrope', fontSize:13, color:'var(--t3)', marginTop:3 }}>Manage your organisation profile and settings</p>
        </div>
        {isAdmin && !editing && (
          <button onClick={() => setEditing(true)} className="btn-secondary" style={{ gap:7 }}>
            <Edit3 size={14} /> Edit Profile
          </button>
        )}
        {isAdmin && editing && (
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            <button onClick={save} disabled={loading} className="btn-primary">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:12 }}>
        {STATS.map(({ label, value, icon:Icon, color }) => (
          <div key={label} className="card" style={{ padding:16 }}>
            <div style={{ width:34, height:34, borderRadius:9, background:`${color}14`, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:10 }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div style={{ fontFamily:'Manrope', fontWeight:800, fontSize:20, color:'var(--t1)', letterSpacing:'-0.5px' }}>{value}</div>
            <div style={{ fontFamily:'Manrope', fontSize:11, color:'var(--t3)', marginTop:2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Profile form */}
      <div className="card" style={{ padding:24 }}>
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24, paddingBottom:20, borderBottom:'1px solid var(--bdr)' }}>
          <div style={{ width:60, height:60, borderRadius:16, background:'linear-gradient(135deg,#2B4A6E,#3F7268)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Building2 size={26} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily:'Manrope', fontWeight:800, fontSize:18, color:'var(--t1)' }}>{form.name || 'Your Organisation'}</div>
            <div style={{ fontFamily:'Manrope', fontSize:12, color:'var(--t3)', marginTop:2 }}>{form.industry || 'Industry not set'} · {form.size || '—'} employees</div>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:18 }}>
          {[
            { label:'Organisation Name', key:'name', icon:Building2, ph:'TechCorp India Solutions' },
            { label:'Email Address',     key:'email', icon:Mail, ph:'admin@company.in', type:'email' },
            { label:'Phone Number',      key:'phone', icon:Phone, ph:'+91 22 4567 8900' },
            { label:'Website',           key:'website', icon:Globe, ph:'https://company.in' },
            { label:'Address',           key:'address', icon:MapPin, ph:'Mumbai, Maharashtra, India' },
          ].map(({ label, key, icon:Icon, ph, type='text' }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <div style={{ position:'relative' }}>
                <Icon size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--t3)', pointerEvents:'none' }} />
                <input type={type} value={form[key]} onChange={e => S(key, e.target.value)}
                  disabled={!editing} placeholder={ph}
                  className="input" style={{ paddingLeft:32 }} />
              </div>
            </div>
          ))}
          <div>
            <label className="label">Industry</label>
            <select value={form.industry} onChange={e => S('industry', e.target.value)} disabled={!editing} className="input">
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Company Size</label>
            <select value={form.size} onChange={e => S('size', e.target.value)} disabled={!editing} className="input">
              <option value="">Select size</option>
              {SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
            </select>
          </div>
        </div>

        {!isAdmin && (
          <div style={{ marginTop:18, padding:'10px 14px', borderRadius:9, background:'rgba(43,74,110,0.08)', border:'1px solid rgba(43,74,110,0.18)', fontFamily:'Manrope', fontSize:12, color:'#2B4A6E' }}>
            Contact your Admin to update organisation details.
          </div>
        )}
      </div>
    </div>
  );
}
