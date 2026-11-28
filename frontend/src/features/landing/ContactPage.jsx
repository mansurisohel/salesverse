import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import SiteNav from '../../components/site/SiteNav';
import SiteFooter from '../../components/site/SiteFooter';
import { C } from '../landing/colors';
import api from '../../services/api/axios';

const SUBJECTS = [
  { value: 'sales',       label: 'Sales enquiry' },
  { value: 'support',     label: 'Product support' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'careers',     label: 'Careers' },
  { value: 'other',       label: 'Something else' },
];

export default function ContactPage() {
  const [dark, setDark] = useState(() => localStorage.getItem('lp-theme') === 'dark');
  useEffect(() => { localStorage.setItem('lp-theme', dark ? 'dark' : 'light'); }, [dark]);

  const location = useLocation();
  const prefill = location.state || {};
  const [form, setForm] = useState({
    name: '', email: '', company: '',
    subject: prefill.prefillSubject || 'sales',
    message: prefill.prefillMessage || '',
  });
  const [status, setStatus]   = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setStatus('error'); setErrorMsg('Please write at least a few words so we know how to help.');
      return;
    }
    setStatus('loading'); setErrorMsg('');
    try {
      await api.post('/contact', form);
      setStatus('success');
      setForm({ name: '', email: '', company: '', subject: 'sales', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.response?.data?.message || 'Something went wrong. Please try again in a moment.');
    }
  };

  const inputStyle = {
    background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, color: C.h(dark),
    borderRadius: 10, padding: '11px 14px', fontSize: 14, fontFamily: 'Manrope, DM Sans, sans-serif', width: '100%', outline: 'none',
  };
  const labelStyle = { fontSize: 13, fontWeight: 700, color: C.h(dark), marginBottom: 6, display: 'block' };

  return (
    <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', minHeight: '100vh', background: C.sectionA(dark) }}>
      <SiteNav dark={dark} setDark={setDark} />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '128px 24px 88px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h1 style={{ fontWeight: 800, fontSize: 'clamp(32px,5vw,48px)', color: C.h(dark), marginBottom: 14, letterSpacing: '-0.5px' }}>
            Let's talk
          </h1>
          <p style={{ fontSize: 16, color: C.p(dark), maxWidth: 540, margin: '0 auto', lineHeight: 1.6 }}>
            Questions about SalesVerse, pricing, or a custom rollout for your sales team? Send us a message — a real human reads every one.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: 40 }} className="contact-grid">
          {/* Form */}
          <div style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 18, padding: 32 }}>
            {status === 'success' ? (
              <div style={{ textAlign: 'center', padding: '40px 12px' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <CheckCircle size={26} color="#10B981" />
                </div>
                <h3 style={{ fontWeight: 800, fontSize: 19, color: C.h(dark), marginBottom: 8 }}>Message sent</h3>
                <p style={{ color: C.p(dark), fontSize: 14, marginBottom: 20 }}>Thanks for reaching out — we'll get back to you within 1 business day.</p>
                <button onClick={() => setStatus('idle')} style={{ background: 'transparent', border: `1px solid ${C.cardBdr(dark)}`, color: C.h(dark), borderRadius: 9, padding: '9px 18px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }} className="contact-form-row">
                  <div>
                    <label style={labelStyle}>Full name</label>
                    <input required value={form.name} onChange={e => set('name', e.target.value)} style={inputStyle} placeholder="Priya Sharma" />
                  </div>
                  <div>
                    <label style={labelStyle}>Email</label>
                    <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} style={inputStyle} placeholder="priya@company.com" />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }} className="contact-form-row">
                  <div>
                    <label style={labelStyle}>Company <span style={{ opacity: 0.6, fontWeight: 500 }}>(optional)</span></label>
                    <input value={form.company} onChange={e => set('company', e.target.value)} style={inputStyle} placeholder="Acme Pvt Ltd" />
                  </div>
                  <div>
                    <label style={labelStyle}>Topic</label>
                    <select value={form.subject} onChange={e => set('subject', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                      {SUBJECTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>Message</label>
                  <textarea required value={form.message} onChange={e => set('message', e.target.value)} rows={5}
                    style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                    placeholder="Tell us a bit about your team and what you're looking for..." />
                </div>
                {status === 'error' && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, padding: '10px 14px', marginBottom: 16 }}>
                    <AlertCircle size={15} color="#EF4444" style={{ marginTop: 1, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#EF4444' }}>{errorMsg}</span>
                  </div>
                )}
                <button type="submit" disabled={status === 'loading'}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,#2B4A6E,#1E3A5A)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 26px', fontWeight: 700, fontSize: 14, cursor: status === 'loading' ? 'default' : 'pointer', opacity: status === 'loading' ? 0.75 : 1, boxShadow: '0 4px 14px rgba(43,74,110,0.3)' }}>
                  {status === 'loading' ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {status === 'loading' ? 'Sending...' : 'Send message'}
                </button>
              </form>
            )}
          </div>

          {/* Contact info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              [Mail, 'Email us', 'hello@salesverse.ai', 'We reply within 1 business day'],
              [Phone, 'Call us', '+91 22 6612 3456', 'Mon–Fri, 9:30am–6:30pm IST'],
              [MapPin, 'Visit us', 'Mumbai, Maharashtra', 'By appointment only'],
            ].map(([Icon, title, val, sub]) => (
              <div key={title} style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 14, padding: 20, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(43,74,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} color="#2B4A6E" />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: C.h(dark), marginBottom: 2 }}>{title}</p>
                  <p style={{ fontSize: 14, color: C.h(dark), fontWeight: 600 }}>{val}</p>
                  <p style={{ fontSize: 12, color: C.sub(dark), marginTop: 2 }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SiteFooter />
      <style>{`
        @media (max-width: 800px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 520px) {
          .contact-form-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
