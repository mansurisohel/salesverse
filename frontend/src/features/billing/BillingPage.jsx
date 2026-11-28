import { useState } from 'react';
import { useSelector } from 'react-redux';
import { CreditCard, CheckCircle, Zap, Shield, Users, ArrowRight, Star, Clock, AlertCircle } from 'lucide-react';

const PLANS = [
  {
    key:'starter', name:'Starter', price:{ m:0, a:0 }, color:'#64748B',
    desc:'For solo reps and small teams just starting out.',
    features:['Up to 250 leads','1 user seat','Basic CRM features','Email templates','Community support'],
    out:['AI Lead Scoring','Revenue Forecast','API Access','Priority Support'],
  },
  {
    key:'professional', name:'Professional', price:{ m:2999, a:2399 }, color:'#2B4A6E',
    desc:'For growing sales teams who need AI-powered insights.', featured:true,
    features:['Unlimited leads','Up to 10 users','AI Lead Scoring','Email generation','Revenue forecasting','Analytics suite','Priority support','API access'],
    out:['White-label','Custom contracts'],
  },
  {
    key:'enterprise', name:'Enterprise', price:{ m:7999, a:6399 }, color:'#3F7268',
    desc:'For large organisations with advanced security needs.',
    features:['Unlimited everything','Unlimited users','RBAC & audit logs','SSO / SAML','Dedicated CSM','SLA guarantee','White-label','Custom integrations'],
    out:[],
  },
];

const INVOICE_HISTORY = [
  { date:'01 Jun 2025', amount:'₹2,399', plan:'Professional (Annual)', status:'Paid' },
  { date:'01 May 2025', amount:'₹2,399', plan:'Professional (Annual)', status:'Paid' },
  { date:'01 Apr 2025', amount:'₹2,399', plan:'Professional (Annual)', status:'Paid' },
];

export default function BillingPage() {
  const { organization } = useSelector(s => s.auth);
  const [annual, setAnnual] = useState(true);
  const current = organization?.subscription?.plan || 'starter';

  const fmt = n => n === 0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`;

  return (
    <div className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div>
        <h1 className="page-title">Billing & Subscription</h1>
        <p style={{ fontFamily:'Manrope', fontSize:13, color:'var(--t3)', marginTop:3 }}>Manage your plan and payment information</p>
      </div>

      {/* Current plan banner */}
      <div className="card" style={{ padding:20, display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:16, borderLeft:'3px solid #2B4A6E' }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:44, height:44, borderRadius:12, background:'rgba(43,74,110,0.10)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Star size={20} color="#2B4A6E" />
          </div>
          <div>
            <div style={{ fontFamily:'Manrope', fontWeight:800, fontSize:15, color:'var(--t1)' }}>
              {current.charAt(0).toUpperCase() + current.slice(1)} Plan
            </div>
            <div style={{ fontFamily:'Manrope', fontSize:12, color:'var(--t3)', marginTop:2 }}>
              Status: <span style={{ color:'#22C55E', fontWeight:700 }}>{organization?.subscription?.status || 'Active'}</span>
              {' · '}Next billing: 1 Jul 2025
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn-secondary" style={{ fontSize:12, height:34 }}>
            <CreditCard size={13} /> Update Payment
          </button>
          <button className="btn-danger" style={{ fontSize:12, height:34 }}>Cancel Plan</button>
        </div>
      </div>

      {/* Toggle */}
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <span style={{ fontFamily:'Manrope', fontWeight:700, fontSize:13, color:'var(--t2)' }}>Billing Period:</span>
        <div style={{ display:'inline-flex', padding:3, borderRadius:10, gap:3, background:'var(--surf2)', border:'1px solid var(--bdr)' }}>
          {[['Monthly',false],['Annual',true]].map(([lbl,val]) => (
            <button key={lbl} onClick={() => setAnnual(val)} style={{
              padding:'6px 16px', borderRadius:8, fontFamily:'Manrope', fontWeight:700, fontSize:12,
              cursor:'pointer', border:'none', transition:'all 0.15s',
              background: annual===val ? '#2B4A6E' : 'transparent',
              color: annual===val ? '#fff' : 'var(--t2)',
            }}>
              {lbl} {val && <span style={{ fontSize:10, color: annual===val ? '#86EFAC' : '#22C55E' }}>–20%</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Plan cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:16, alignItems:'stretch' }}>
        {PLANS.map(plan => {
          const isActive = current === plan.key;
          return (
            <div key={plan.key} className="card" style={{
              padding:24, display:'flex', flexDirection:'column', gap:0, position:'relative',
              border: isActive ? `2px solid ${plan.color}` : plan.featured ? `2px solid ${plan.color}50` : undefined,
              background: isActive ? `${plan.color}06` : undefined,
            }}>
              {plan.featured && !isActive && (
                <div style={{ position:'absolute', top:-11, left:'50%', transform:'translateX(-50%)', padding:'3px 12px', borderRadius:99, fontFamily:'Manrope', fontWeight:800, fontSize:10, color:'#fff', background:'linear-gradient(90deg,#2B4A6E,#3F7268)', whiteSpace:'nowrap' }}>
                  MOST POPULAR
                </div>
              )}
              {isActive && (
                <div style={{ position:'absolute', top:-11, left:'50%', transform:'translateX(-50%)', padding:'3px 12px', borderRadius:99, fontFamily:'Manrope', fontWeight:800, fontSize:10, color:'#fff', background:plan.color, whiteSpace:'nowrap' }}>
                  CURRENT PLAN
                </div>
              )}
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:plan.color }} />
                <span style={{ fontFamily:'Manrope', fontWeight:800, fontSize:15, color:'var(--t1)' }}>{plan.name}</span>
              </div>
              <div style={{ marginBottom:6 }}>
                <span style={{ fontFamily:'Manrope', fontWeight:800, fontSize:32, color:'var(--t1)', letterSpacing:'-1px' }}>
                  {fmt(plan.price[annual?'a':'m'])}
                </span>
                {plan.price[annual?'a':'m'] > 0 && <span style={{ fontFamily:'Manrope', fontSize:13, color:'var(--t3)' }}>/mo</span>}
              </div>
              <p style={{ fontFamily:'Manrope', fontSize:12, color:'var(--t3)', marginBottom:20, lineHeight:1.6 }}>{plan.desc}</p>

              <button className={isActive ? 'btn-secondary' : 'btn-primary'} style={{ marginBottom:20, fontSize:12, justifyContent:'center', borderColor: isActive ? plan.color : undefined }}>
                {isActive ? 'Current Plan' : `Upgrade to ${plan.name}`}
                {!isActive && <ArrowRight size={13} />}
              </button>

              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <CheckCircle size={13} color="#22C55E" />
                    <span style={{ fontFamily:'Manrope', fontSize:12, color:'var(--t2)' }}>{f}</span>
                  </div>
                ))}
                {plan.out.map(f => (
                  <div key={f} style={{ display:'flex', alignItems:'center', gap:8, opacity:0.35 }}>
                    <span style={{ width:13, height:13, display:'inline-block' }}>—</span>
                    <span style={{ fontFamily:'Manrope', fontSize:12, color:'var(--t3)' }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoice history */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--bdr)', display:'flex', alignItems:'center', gap:10 }}>
          <Clock size={16} color="var(--t3)" />
          <span style={{ fontFamily:'Manrope', fontWeight:800, fontSize:14, color:'var(--t1)' }}>Invoice History</span>
        </div>
        <div className="table-scroll">
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {['Date','Plan','Amount','Status',''].map(h => <th key={h} className="table-header">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {INVOICE_HISTORY.map((inv,i) => (
                <tr key={i} className="table-row">
                  <td className="table-cell" style={{ color:'var(--t2)' }}>{inv.date}</td>
                  <td className="table-cell">{inv.plan}</td>
                  <td className="table-cell" style={{ fontWeight:700 }}>{inv.amount}</td>
                  <td className="table-cell"><span className="badge-green">{inv.status}</span></td>
                  <td className="table-cell"><button className="btn-ghost" style={{ height:28, fontSize:11, padding:'0 10px' }}>Download</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
