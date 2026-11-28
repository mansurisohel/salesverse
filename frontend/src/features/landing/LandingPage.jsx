import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3, Users, Briefcase, Zap, TrendingUp, Activity,
  CheckCircle, ArrowRight, Star, ChevronDown,
  Shield, Globe, Target, Brain, Sparkles, Mail, X,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { C } from './colors';
import SiteNav from '../../components/site/SiteNav';
import SiteFooter from '../../components/site/SiteFooter';

// ── Hero Section ─────────────────────────────────────────────────────
function Hero({ dark }) {
  const heroBg = dark
    ? 'linear-gradient(160deg, #060D18 0%, #0B1526 50%, #060D18 100%)'
    : 'linear-gradient(160deg, #FFFFFF 0%, #F8FAFC 55%, #FFFFFF 100%)';

  return (
    <section style={{ background: heroBg, minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden', position: 'relative' }}>
      {/* Grid dots */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: `radial-gradient(${dark ? 'rgba(43,74,110,0.12)' : 'rgba(43,74,110,0.07)'} 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
      }} />
      {/* Glow blobs */}
      <div style={{ position: 'absolute', top: '15%', left: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(43,74,110,0.15), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '-5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.12), transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 24px 80px', width: '100%', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 99, marginBottom: 24, background: dark ? 'rgba(43,74,110,0.15)' : 'rgba(43,74,110,0.08)', border: `1px solid ${dark ? 'rgba(43,74,110,0.3)' : 'rgba(43,74,110,0.2)'}` }}>
            <Sparkles size={12} color="#2B4A6E" />
            <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#2B4A6E' }}>AI-Powered Enterprise CRM</span>
          </div>

          <h1 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(36px, 6vw, 64px)', lineHeight: 1.1, color: C.h(dark), marginBottom: 20, maxWidth: 860, letterSpacing: '-1px' }}>
            Close More Deals with{' '}
            <span style={{ background: 'linear-gradient(135deg, #2B4A6E, #3F7268)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              AI Intelligence
            </span>
          </h1>

          <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 18, color: C.p(dark), lineHeight: 1.7, marginBottom: 36, maxWidth: 580 }}>
            SalesVerse scores your leads, writes your emails, and forecasts your revenue — so your team can focus on what matters: selling.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 52 }}>
            <Link to="/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 10,
              fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: '#fff', textDecoration: 'none',
              background: 'linear-gradient(135deg, #2B4A6E, #3F7268)', boxShadow: '0 4px 20px rgba(43,74,110,0.35)', transition: 'transform 0.15s, box-shadow 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(43,74,110,0.45)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 20px rgba(43,74,110,0.35)'; }}>
              Start Free — No Credit Card <ArrowRight size={15} />
            </Link>
            <a href="#features" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 10,
              fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: C.p(dark), textDecoration: 'none',
              background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`,
            }}>
              See Features
            </a>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 'clamp(20px, 6vw, 48px)', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 60 }}>
            {[['500+','Teams using SalesVerse'], ['98%','Customer satisfaction'], ['2×','Faster deal closing'], ['$2.4M+','Revenue tracked']].map(([num, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 28, color: C.h(dark), letterSpacing: '-0.5px' }}>{num}</div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, color: C.sub(dark), marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Dashboard mockup */}
          <div style={{ width: '100%', maxWidth: 880, position: 'relative' }}>
            <div style={{ position: 'absolute', inset: -20, borderRadius: 24, background: 'linear-gradient(135deg, rgba(43,74,110,0.15), rgba(124,58,237,0.10))', filter: 'blur(30px)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, boxShadow: dark ? '0 40px 80px rgba(0,0,0,0.6)' : '0 40px 80px rgba(0,0,0,0.12)', background: C.cardBg(dark) }}>
              {/* Browser bar */}
              <div style={{ height: 40, background: dark ? '#060D18' : '#F1F5F9', borderBottom: `1px solid ${C.cardBdr(dark)}`, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 8 }}>
                {['#EF4444','#F59E0B','#22C55E'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                <div style={{ flex: 1, minWidth: 0, margin: '0 16px', height: 20, borderRadius: 99, background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', padding: '0 10px' }}>
                  <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 10, color: C.sub(dark), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>app.salesverse.ai/dashboard</span>
                </div>
              </div>
              {/* App shell */}
              <div style={{ display: 'flex', height: 320 }}>
                {/* Sidebar */}
                <div style={{ width: 'clamp(36px, 10vw, 48px)', background: dark ? '#060D18' : '#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 10, flexShrink: 0 }}>
                  <div style={{ width: 26, height: 26, background: '#2B4A6E', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={12} color="#fff" />
                  </div>
                  {[BarChart3, Users, TrendingUp, Activity, Brain].map((Icon, i) => (
                    <div key={i} style={{ width: 26, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? 'rgba(43,74,110,0.2)' : 'transparent' }}>
                      <Icon size={13} color={i === 0 ? '#8FAFD8' : 'rgba(255,255,255,0.2)'} />
                    </div>
                  ))}
                </div>
                {/* Content */}
                <div style={{ flex: 1, minWidth: 0, padding: 'clamp(10px, 3vw, 16px)', background: dark ? '#0B1526' : '#F8FAFC', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 13, color: C.h(dark) }}>Dashboard</div>
                  {/* Metric cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'clamp(5px, 1.5vw, 8px)' }}>
                    {[['Leads','1,284','+12%','#2B4A6E'], ['Revenue','$248k','+8%','#22C55E'], ['Won','47','+5%','#3F7268']].map(([label, val, pct, color]) => (
                      <div key={label} style={{ minWidth: 0, background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 10, padding: 'clamp(6px, 2vw, 10px)' }}>
                        <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 9, color: C.sub(dark), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
                        <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(13px, 4vw, 20px)', color: C.h(dark), lineHeight: 1.2, margin: '4px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{val}</div>
                        <div style={{ display: 'inline-block', fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99, background: `${color}18`, color, whiteSpace: 'nowrap' }}>{pct}</div>
                      </div>
                    ))}
                  </div>
                  {/* Chart */}
                  <div style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 10, padding: 10, flex: 1 }}>
                    <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 9, fontWeight: 700, color: C.sub(dark), marginBottom: 8 }}>REVENUE TREND</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 70 }}>
                      {[25,40,30,55,48,70,58,80,65,88,72,100].map((h, i) => (
                        <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: '3px 3px 0 0', background: i === 11 ? '#2B4A6E' : `rgba(43,74,110,${0.15 + h / 250})` }} />
                      ))}
                    </div>
                  </div>
                  {/* AI insight */}
                  <div style={{ background: dark ? 'rgba(43,74,110,0.10)' : 'rgba(43,74,110,0.06)', border: '1px solid rgba(43,74,110,0.18)', borderRadius: 8, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={11} color="#2B4A6E" />
                    <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 10, color: C.p(dark) }}>
                      <strong style={{ color: '#2B4A6E' }}>AI:</strong> 3 hot leads need follow-up today
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating score card */}
            <div style={{ position: 'absolute', bottom: -16, right: 24, padding: '10px 14px', borderRadius: 12, background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, boxShadow: dark ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #22C55E, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 14, color: '#fff' }}>92</div>
              <div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 12, color: C.h(dark) }}>AI Lead Score</div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 10, color: C.sub(dark) }}>Grade A · Hot lead</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Features ─────────────────────────────────────────────────────────
function Features({ dark }) {
  const features = [
    { icon: Brain,      title: 'AI Lead Scoring',     desc: 'Every lead gets an automatic 0–100 score. Focus your energy on the highest-value prospects first.',        color: '#2B4A6E', pill: 'Smart'     },
    { icon: Mail,       title: 'Email Generation',    desc: 'Write personalised outreach in seconds. AI-powered email copy that actually converts.',                  color: '#3F7268', pill: 'AI'        },
    { icon: TrendingUp, title: 'Revenue Forecasting', desc: 'Accurate 30-day revenue forecasts from your live pipeline. Never miss quota again.',                        color: '#22C55E', pill: 'Predictive'},
    { icon: Shield,     title: 'Enterprise Security', desc: 'RBAC, JWT refresh tokens, full audit logs, and rate limiting. SOC 2 ready out of the box.',                color: '#F59E0B', pill: 'Secure'    },
    { icon: BarChart3,  title: 'Analytics Suite',     desc: 'Pipeline funnel, lead source ROI, revenue trends, and team performance — all in one dashboard.',            color: '#EF4444', pill: 'Insights'  },
    { icon: Globe,      title: 'Open API',             desc: 'Integrate SalesVerse with any tool via our RESTful API. Webhooks and official SDKs included.',                color: '#06B6D4', pill: 'Open'      },
  ];
  return (
    <section id="features" style={{ background: C.sectionB(dark), padding: '96px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#2B4A6E', background: 'rgba(43,74,110,0.10)', border: '1px solid rgba(43,74,110,0.2)', marginBottom: 16 }}>Everything you need</div>
          <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(28px, 4vw, 42px)', color: C.h(dark), letterSpacing: '-0.5px', marginBottom: 14 }}>Built for modern sales teams</h2>
          <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 16, color: C.p(dark), maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>From first touch to closed deal, SalesVerse handles the busywork so you can focus on relationships.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20 }}>
          {features.map(({ icon: Icon, title, desc, color, pill }) => (
            <div key={title}
              style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 14, padding: 24, transition: 'all 0.2s', cursor: 'default' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = color + '50'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = dark ? '0 12px 40px rgba(0,0,0,0.4)' : '0 12px 40px rgba(0,0,0,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.cardBdr(dark); e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} color={color} /></div>
                <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: color + '14', color }}>{pill}</span>
              </div>
              <h3 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 15, color: C.h(dark), marginBottom: 8 }}>{title}</h3>
              <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.p(dark), lineHeight: 1.65 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Reviews (auto-rotating slider) ───────────────────────────────────
function Reviews({ dark }) {
  const [idx, setIdx] = useState(0);
  const timerRef = useRef(null);
  const reviews = [
    { name: 'Sarah Chen',    role: 'VP of Sales, NovaTech',     avatar: 'SC', text: 'SalesVerse transformed our pipeline. The AI lead scoring alone saved us 10 hours per week — and our close rate jumped from 8% to 23% in 3 months.' },
    { name: 'Marcus Rivera', role: 'Sales Director, GlobalEdge', avatar: 'MR', text: "The email generation is genuinely impressive. We're sending hyper-personalised outreach at scale and our reply rates are up 340%. It's like having a senior copywriter on call." },
    { name: 'Priya Patel',   role: 'Founder, LaunchPad SaaS',   avatar: 'PP', text: "As a solo founder, SalesVerse is like having an entire sales ops team. The forecasting helped me land our Series A by showing investors clear revenue predictability." },
    { name: 'Jordan Kim',    role: 'RevOps Lead, Apex',          avatar: 'JK', text: "Finally a CRM that doesn't need a 40-hour onboarding. Up and running in a day. The audit log keeps our compliance team happy and the RBAC is actually intuitive." },
    { name: 'Alex Thompson', role: 'Enterprise AE, Vertex',      avatar: 'AT', text: "I've used Salesforce, HubSpot, and Pipedrive. SalesVerse beats them all on AI capability. My deal cycle dropped 35% because I'm always following up at the right moment." },
  ];

  const advance = (dir) => {
    clearTimeout(timerRef.current);
    setIdx(i => (i + dir + reviews.length) % reviews.length);
    timerRef.current = setTimeout(() => setIdx(i => (i + 1) % reviews.length), 5000);
  };

  useEffect(() => {
    timerRef.current = setTimeout(() => setIdx(i => (i + 1) % reviews.length), 5000);
    return () => clearTimeout(timerRef.current);
  }, [idx]);

  const r = reviews[idx];

  return (
    <section id="reviews" style={{ background: C.sectionA(dark), padding: '96px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#22C55E', background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.2)', marginBottom: 16 }}>Customer love</div>
          <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 40px)', color: C.h(dark), letterSpacing: '-0.5px', marginBottom: 12 }}>Trusted by 500+ sales teams</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            {[...Array(5)].map((_, i) => <Star key={i} size={18} fill="#F59E0B" color="#F59E0B" />)}
            <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: C.h(dark), marginLeft: 6 }}>4.9 / 5</span>
            <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.sub(dark), marginLeft: 4 }}>from 500+ reviews</span>
          </div>
        </div>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div key={idx} style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 16, padding: 'clamp(22px, 6vw, 36px) clamp(20px, 6vw, 40px)', boxShadow: dark ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(0,0,0,0.06)', animation: 'fadeIn 0.4s ease-out' }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
              {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#F59E0B" color="#F59E0B" />)}
            </div>
            <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 17, color: C.p(dark), lineHeight: 1.75, marginBottom: 28, fontStyle: 'italic' }}>"{r.text}"</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#2B4A6E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 14, color: '#fff', flexShrink: 0 }}>{r.avatar}</div>
              <div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 14, color: C.h(dark) }}>{r.name}</div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, color: C.sub(dark), marginTop: 2 }}>{r.role}</div>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 28 }}>
            <button onClick={() => advance(-1)} style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${C.cardBdr(dark)}`, background: C.cardBg(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.p(dark) }}><ChevronLeft size={16} /></button>
            <div style={{ display: 'flex', gap: 8 }}>
              {reviews.map((_, i) => (
                <button key={i} onClick={() => advance(i - idx)} style={{ height: 6, borderRadius: 99, background: i === idx ? '#2B4A6E' : C.cardBdr(dark), border: 'none', cursor: 'pointer', transition: 'all 0.3s', width: i === idx ? 24 : 6 }} />
              ))}
            </div>
            <button onClick={() => advance(1)} style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${C.cardBdr(dark)}`, background: C.cardBg(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.p(dark) }}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Pricing ───────────────────────────────────────────────────────────
function Pricing({ dark }) {
  const [annual, setAnnual] = useState(true);
  const plans = [
    { name: 'Starter',      price: { m: 0,  a: 0  }, desc: 'For solo reps and freelancers',    color: '#64748B', cta: 'Start Free',       features: ['250 leads','1 user','Basic CRM','Email templates','Community support'],                                                                    out: ['AI Scoring','Forecasting','API Access'] },
    { name: 'Professional', price: { m: 39, a: 29 }, desc: 'For growing sales teams',           color: '#2B4A6E', cta: 'Start 14-Day Trial', featured: true, features: ['Unlimited leads','10 users','AI Lead Scoring','Email generation','Revenue forecasting','Analytics suite','Priority support','API access'], out: ['White-label'] },
    { name: 'Enterprise',   price: { m: 99, a: 79 }, desc: 'For large organisations',           color: '#3F7268', cta: 'Contact Sales',      features: ['Unlimited everything','Unlimited users','SSO / SAML','Dedicated CSM','SLA guarantee','White-label','Custom integrations','On-premise option'],   out: [] },
  ];
  return (
    <section id="pricing" style={{ background: C.sectionB(dark), padding: '96px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#3F7268', background: 'rgba(124,58,237,0.10)', border: '1px solid rgba(124,58,237,0.2)', marginBottom: 16 }}>Transparent pricing</div>
          <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 42px)', color: C.h(dark), letterSpacing: '-0.5px', marginBottom: 12 }}>Simple plans, powerful results</h2>
          <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 15, color: C.p(dark), marginBottom: 28 }}>No hidden fees. Cancel anytime.</p>
          <div style={{ display: 'inline-flex', padding: 4, borderRadius: 12, gap: 4, background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}` }}>
            {[['Monthly', false],['Annual', true]].map(([label, val]) => (
              <button key={label} onClick={() => setAnnual(val)} style={{ padding: '7px 18px', borderRadius: 8, fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 13, cursor: 'pointer', border: 'none', transition: 'all 0.15s', background: annual === val ? '#2B4A6E' : 'transparent', color: annual === val ? '#fff' : C.p(dark) }}>
                {label} {val && <span style={{ color: annual ? '#86efac' : '#22C55E', fontSize: 11 }}>-25%</span>}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20, alignItems: 'stretch' }}>
          {plans.map(plan => (
            <div key={plan.name} style={{ background: plan.featured ? (dark ? '#111D2E' : '#EFF6FF') : C.cardBg(dark), border: `${plan.featured ? 2 : 1}px solid ${plan.featured ? '#2B4A6E' : C.cardBdr(dark)}`, borderRadius: 16, padding: 28, display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: plan.featured ? '0 0 60px rgba(43,74,110,0.15)' : 'none', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              {plan.featured && <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 10, color: '#fff', background: 'linear-gradient(90deg, #2B4A6E, #3F7268)', whiteSpace: 'nowrap' }}>MOST POPULAR</div>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: plan.color }} />
                <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 16, color: C.h(dark) }}>{plan.name}</span>
              </div>
              <div style={{ marginBottom: 8 }}>
                <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 38, color: C.h(dark), letterSpacing: '-1px' }}>{plan.price[annual ? 'a' : 'm'] === 0 ? 'Free' : `$${plan.price[annual ? 'a' : 'm']}`}</span>
                {plan.price[annual ? 'a' : 'm'] > 0 && <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 14, color: C.sub(dark) }}>/mo</span>}
              </div>
              <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.p(dark), marginBottom: 20 }}>{plan.desc}</p>
              <Link to="/register" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px 0', borderRadius: 10, fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none', marginBottom: 24, transition: 'all 0.15s', background: plan.featured ? '#2B4A6E' : 'transparent', color: plan.featured ? '#fff' : C.p(dark), border: plan.featured ? 'none' : `1px solid ${C.cardBdr(dark)}` }}
                onMouseEnter={e => { if (!plan.featured) { e.currentTarget.style.borderColor = plan.color; e.currentTarget.style.color = plan.color; } else e.currentTarget.style.background = '#1E3A5A'; }}
                onMouseLeave={e => { if (!plan.featured) { e.currentTarget.style.borderColor = C.cardBdr(dark); e.currentTarget.style.color = C.p(dark); } else e.currentTarget.style.background = '#2B4A6E'; }}>
                {plan.cta} <ArrowRight size={13} />
              </Link>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {plan.features.map(f => <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckCircle size={13} color="#22C55E" /><span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.p(dark) }}>{f}</span></div>)}
                {plan.out.map(f => <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.35 }}><X size={13} color={C.sub(dark)} /><span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.sub(dark) }}>{f}</span></div>)}
              </div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, color: C.sub(dark), marginTop: 32 }}>All plans include 256-bit encryption, daily backups, and 99.9% uptime SLA.</p>
      </div>
    </section>
  );
}

// ── About ─────────────────────────────────────────────────────────────
function About({ dark }) {
  const pillars = [
    { icon: Zap,    title: 'Lightning Fast', desc: "Sub-100ms API. Your team won't wait for slow page loads." },
    { icon: Shield, title: 'Privacy First',  desc: 'GDPR compliant. Your data is never used to train AI models.' },
    { icon: Users,  title: 'Team-first',     desc: 'RBAC, shared dashboards, and collaboration built-in from day one.' },
    { icon: Globe,  title: 'Global Ready',   desc: 'Multi-currency, multi-timezone, 50+ language support.' },
  ];
  return (
    <section id="about" style={{ background: C.sectionA(dark), padding: '96px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 'clamp(32px, 8vw, 64px)', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#2B4A6E', background: 'rgba(43,74,110,0.10)', border: '1px solid rgba(43,74,110,0.2)', marginBottom: 20 }}>Our story</div>
            <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 38px)', color: C.h(dark), letterSpacing: '-0.5px', marginBottom: 20, lineHeight: 1.2 }}>Built by sales people,<br />for sales people</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {['SalesVerse was born out of frustration. Our founders spent years manually updating CRM records, writing repetitive follow-up emails, and guessing which leads to prioritise.',
                'In 2023 we set out to build the CRM we always wished existed — one that works for the rep, not against them. AI handles the busywork; you close the deal.',
                'Today we serve 500+ sales teams across 40 countries — from solo founders to enterprises with 500+ reps. Proudly bootstrapped, profitable, and obsessed with your quota.'].map((p, i) => (
                <p key={i} style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 15, color: C.p(dark), lineHeight: 1.75 }}>{p}</p>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 32, marginTop: 32, flexWrap: 'wrap' }}>
              {[['2023','Founded'],['500+','Customers'],['40+','Countries'],['99.9%','Uptime']].map(([val, label]) => (
                <div key={label}>
                  <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 26, color: C.h(dark), letterSpacing: '-0.5px' }}>{val}</div>
                  <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, color: C.sub(dark), marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {pillars.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 14, padding: 20 }}>
                <div style={{ width: 36, height: 36, background: 'rgba(43,74,110,0.10)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}><Icon size={18} color="#2B4A6E" /></div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 14, color: C.h(dark), marginBottom: 6 }}>{title}</div>
                <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, color: C.p(dark), lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Demo Credentials Banner ──────────────────────────────────────────
// ── FAQ ───────────────────────────────────────────────────────────────
function FAQ({ dark }) {
  const [open, setOpen] = useState(null);
  const faqs = [
    { q: 'Do I need a credit card to start?',         a: 'No. The Starter plan is completely free, forever. No credit card required. Professional and Enterprise plans include a 14-day free trial.' },
    { q: 'How does AI lead scoring work?',            a: 'Our AI analyses 30+ signals: company firmographics, contact authority, engagement signals, and source quality. Each lead gets a 0–100 score, updated in real-time.' },
    { q: 'Can I import from my existing CRM?',        a: 'Yes. We support CSV/Excel imports for leads, contacts, and deals. We also have native integrations with Salesforce, HubSpot, and Pipedrive — including bi-directional sync.' },
    { q: 'Is my data secure?',                        a: "All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We're hosted on AWS with SOC 2 Type II certification. Your data is never shared, sold, or used to train AI models." },
    { q: 'How many users can I have?',                a: 'Starter: 1 user. Professional: up to 10 users. Enterprise: unlimited users. All plans include role-based access control.' },
    { q: 'Does AI work without an API key?',   a: 'Yes. SalesVerse has a built-in knowledge base that handles lead frameworks, email templates, and pipeline guidance. Add your own AI provider key for fully personalised, AI-generated content.' },
    { q: "What's included in the free trial?",        a: 'The 14-day Professional trial includes everything — unlimited leads, AI scoring, email generation, forecasting, and priority support. No feature gates, no credit card.' },
    { q: 'Can I cancel anytime?',                     a: 'Yes, cancel with one click from account settings. Annual plans receive a pro-rated refund for unused months. No cancellation fees.' },
  ];
  return (
    <section id="faq" style={{ background: C.sectionB(dark), padding: '96px 0' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 12, fontWeight: 700, color: '#F59E0B', background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: 16 }}>FAQ</div>
          <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 40px)', color: C.h(dark), letterSpacing: '-0.5px', marginBottom: 12 }}>Frequently asked questions</h2>
          <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 14, color: C.p(dark) }}>Can't find your answer? <a href="mailto:support@salesverse.ai" style={{ color: '#2B4A6E', textDecoration: 'none', fontWeight: 700 }}>Email our team</a></p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ background: C.cardBg(dark), border: `1px solid ${open === i ? '#2B4A6E' : C.cardBdr(dark)}`, borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s' }}>
              <button onClick={() => setOpen(open === i ? null : i)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', gap: 16 }}>
                <span style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: C.h(dark), textAlign: 'left' }}>{faq.q}</span>
                <ChevronDown size={16} color={C.sub(dark)} style={{ transition: 'transform 0.2s', transform: open === i ? 'rotate(180deg)' : '', flexShrink: 0 }} />
              </button>
              {open === i && (
                <div style={{ padding: '0 20px 18px' }}>
                  <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 13, color: C.p(dark), lineHeight: 1.75 }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA Banner ────────────────────────────────────────────────────────
function CTABanner({ dark }) {
  return (
    <section style={{ background: C.sectionA(dark), padding: '80px 0' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ borderRadius: 24, padding: 'clamp(32px, 8vw, 56px) clamp(20px, 6vw, 48px)', textAlign: 'center', position: 'relative', overflow: 'hidden', background: dark ? 'linear-gradient(135deg, #111D2E, #0B1526)' : 'linear-gradient(135deg, #EFF6FF, #F0EBFF)', border: `1px solid ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(43,74,110,0.15)'}` }}>
          <div style={{ position: 'absolute', top: -60, left: '20%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(43,74,110,0.15), transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -60, right: '20%', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.12), transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ width: 52, height: 52, background: 'rgba(43,74,110,0.14)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Sparkles size={24} color="#2B4A6E" />
            </div>
            <h2 style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 40px)', color: C.h(dark), marginBottom: 14, letterSpacing: '-0.5px' }}>Ready to supercharge your sales?</h2>
            <p style={{ fontFamily: 'Manrope, DM Sans, sans-serif', fontSize: 16, color: C.p(dark), marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>Join 500+ teams closing more deals with AI. Start free — no credit card, no setup fees.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 32px', borderRadius: 12, fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: '#fff', textDecoration: 'none', background: 'linear-gradient(135deg, #2B4A6E, #3F7268)', boxShadow: '0 4px 20px rgba(43,74,110,0.35)' }}>
                Sign Up for Free <ArrowRight size={15} />
              </Link>
              <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 12, fontFamily: 'Manrope, DM Sans, sans-serif', fontWeight: 700, fontSize: 14, color: C.p(dark), textDecoration: 'none', background: 'transparent', border: `1px solid ${C.cardBdr(dark)}` }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────
export default function LandingPage() {
  const [dark, setDark] = useState(() => localStorage.getItem('lp-theme') === 'dark');

  // Persist theme
  useEffect(() => {
    localStorage.setItem('lp-theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Scroll to section if arriving via a /#section deep link from another page
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, []);

  return (
    <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', overflowX: 'hidden' }}>
      <SiteNav dark={dark} setDark={setDark} />

      {/* ── CONTENT (dark-mode aware) ── */}
      <Hero        dark={dark} />
      <Features    dark={dark} />
      <Reviews     dark={dark} />
      <Pricing     dark={dark} />
      <About       dark={dark} />
      <FAQ         dark={dark} />
      <CTABanner   dark={dark} />

      <SiteFooter />

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
      `}</style>
    </div>
  );
}
