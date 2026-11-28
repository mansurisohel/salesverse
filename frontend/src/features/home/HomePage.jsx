import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, ArrowRight, ChevronRight, ChevronLeft, CheckCircle,
  BarChart3, Users, TrendingUp, Zap, Shield, Globe, Star,
  Mail, Twitter, Linkedin, Github, ChevronDown, Menu, X,
  Brain, Activity, Sun, Moon, DollarSign, Target, FileText,
} from 'lucide-react';

/* ── Tiny theme hook ─────────────────────────────────────────────── */
function useHomeTheme() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('crm_theme') === 'dark'; } catch { return false; }
  });
  const toggle = () => setDark(d => {
    const next = !d;
    try { localStorage.setItem('crm_theme', next ? 'dark' : 'light'); } catch {}
    document.documentElement.classList.toggle('dark', next);
    return next;
  });
  return [dark, toggle];
}

/* ── Design tokens (home-page specific, not tied to CSS vars) ────── */
const T = {
  bg:     d => d ? '#07101E' : '#FFFFFF',
  bgAlt:  d => d ? '#0C1828' : '#F8FAFC',
  surf:   d => d ? '#0F1E35' : '#FFFFFF',
  bdr:    d => d ? 'rgba(255,255,255,0.08)' : '#E2E8F0',
  h:      d => d ? '#EEF2FA' : '#0F172A',
  p:      d => d ? '#7B93B0' : '#475569',
  muted:  d => d ? '#3D566E' : '#94A3B8',
  navBg:  d => d ? 'rgba(7,16,30,0.92)' : 'rgba(255,255,255,0.92)',
};

/* ════════════════════════════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════════════════════════════ */
function Navbar({ dark, toggleTheme }) {
  const [scrolled,    setScrolled]    = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing',  href: '#pricing'  },
    { label: 'Reviews',  href: '#reviews'  },
    { label: 'About',    href: '#about'    },
    { label: 'FAQ',      href: '#faq'      },
  ];

  const lc = dark ? '#7B93B0' : '#64748B';
  const lh = dark ? '#EEF2FA' : '#0F172A';

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      transition: 'all 0.25s',
      background: scrolled ? T.navBg(dark) : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? `1px solid ${T.bdr(dark)}` : 'none',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)', height: 66, display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0, marginRight: 'auto' }}>
          <div style={{ width: 34, height: 34, background: '#2563EB', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 4px rgba(37,99,235,0.16)' }}>
            <Sparkles size={16} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 17, color: T.h(dark) }}>
            Smart<span style={{ color: '#2563EB' }}>CRM</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav style={{ alignItems: 'center', gap: 28 }} className="hidden md:flex">
          {navLinks.map(({ label, href }) => (
            <a key={label} href={href}
              style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 600, fontSize: 13.5, color: lc, textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.target.style.color = lh}
              onMouseLeave={e => e.target.style.color = lc}>
              {label}
            </a>
          ))}
        </nav>

        {/* Desktop right actions */}
        <div style={{ alignItems: 'center', gap: 8 }} className="hidden md:flex">
          <button onClick={toggleTheme}
            style={{ width: 36, height: 36, borderRadius: 9, border: `1.5px solid ${T.bdr(dark)}`, background: T.surf(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', color: dark ? '#F59E0B' : '#64748B' }}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Link to="/login"
            style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 13, color: T.p(dark), textDecoration: 'none', padding: '0 14px', height: 36, display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = T.h(dark)}
            onMouseLeave={e => e.currentTarget.style.color = T.p(dark)}>
            Sign In
          </Link>
          <Link to="/register"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '0 18px', height: 36, borderRadius: 9, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 13, color: '#fff', textDecoration: 'none', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', boxShadow: '0 2px 10px rgba(37,99,235,0.28)', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(37,99,235,0.4)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 10px rgba(37,99,235,0.28)'; }}>
            Get Started <ArrowRight size={13} />
          </Link>
        </div>

        {/* Mobile controls */}
        <div style={{ alignItems: 'center', gap: 8 }} className="flex md:hidden">
          <button onClick={toggleTheme}
            style={{ width: 34, height: 34, borderRadius: 8, border: `1.5px solid ${T.bdr(dark)}`, background: T.surf(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: dark ? '#F59E0B' : '#64748B' }}>
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button onClick={() => setMobileOpen(o => !o)}
            style={{ width: 36, height: 36, borderRadius: 8, border: `1.5px solid ${T.bdr(dark)}`, background: T.surf(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.h(dark) }}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ background: T.surf(dark), borderTop: `1px solid ${T.bdr(dark)}`, padding: '12px 20px 20px' }} className="md:hidden">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {navLinks.map(({ label, href }) => (
              <a key={label} href={href} onClick={() => setMobileOpen(false)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', fontFamily: 'Manrope,sans-serif', fontWeight: 600, fontSize: 14, color: T.p(dark), textDecoration: 'none', borderBottom: `1px solid ${T.bdr(dark)}` }}>
                {label} <ChevronRight size={14} color={T.muted(dark)} />
              </a>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
              <Link to="/login"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '11px', borderRadius: 10, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 14, color: T.p(dark), textDecoration: 'none', border: `1.5px solid ${T.bdr(dark)}`, background: 'transparent', transition: 'all 0.15s' }}>
                Sign In
              </Link>
              <Link to="/register"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '11px', borderRadius: 10, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 14, color: '#fff', textDecoration: 'none', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)' }}>
                Get Started Free <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/* ════════════════════════════════════════════════════════════════════
   HERO
════════════════════════════════════════════════════════════════════ */
function Hero({ dark }) {
  return (
    <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', background: dark ? 'radial-gradient(ellipse 80% 50% at 50% -10%,rgba(37,99,235,0.20),transparent),#07101E' : 'radial-gradient(ellipse 80% 50% at 50% -10%,rgba(37,99,235,0.09),transparent),#FFFFFF' }}>
      {/* Dot grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${dark?'rgba(37,99,235,0.10)':'rgba(37,99,235,0.06)'} 1px,transparent 1px)`, backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 'clamp(100px,14vw,140px) clamp(16px,4vw,32px) clamp(60px,8vw,80px)', width: '100%', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 14px', borderRadius: 99, marginBottom: 28, background: dark?'rgba(37,99,235,0.14)':'rgba(37,99,235,0.08)', border: `1px solid ${dark?'rgba(37,99,235,0.35)':'rgba(37,99,235,0.2)'}` }}>
            <Sparkles size={12} color="#2563EB" />
            <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#2563EB' }}>AI-Powered CRM for India's Sales Teams</span>
          </div>

          <h1 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(34px,7vw,68px)', lineHeight: 1.08, color: T.h(dark), marginBottom: 22, letterSpacing: '-2px', maxWidth: 900 }}>
            Close Deals Faster with{' '}
            <span style={{ background: 'linear-gradient(135deg,#2563EB,#7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              AI Intelligence
            </span>
          </h1>

          <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 'clamp(15px,2.2vw,18px)', color: T.p(dark), lineHeight: 1.75, maxWidth: 560, marginBottom: 38 }}>
            SalesVerse scores your leads, writes your emails, and forecasts your revenue — so your team spends more time selling, less time typing.
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 52 }}>
            <Link to="/register"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(11px,2vw,13px) clamp(22px,3vw,30px)', borderRadius: 11, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 'clamp(13px,1.8vw,15px)', color: '#fff', textDecoration: 'none', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(37,99,235,0.48)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,99,235,0.35)'; }}>
              Start Free — No Card Required <ArrowRight size={15} />
            </Link>
            <a href="#features"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(11px,2vw,13px) clamp(20px,3vw,26px)', borderRadius: 11, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 'clamp(13px,1.8vw,15px)', color: T.p(dark), textDecoration: 'none', background: T.surf(dark), border: `1.5px solid ${T.bdr(dark)}`, transition: 'all 0.15s' }}>
              See Features
            </a>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 'clamp(28px,5vw,56px)', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 64 }}>
            {[['500+','Companies'],['98%','Satisfaction'],['2×','Faster Close'],['₹2.4Cr+','Revenue Tracked']].map(([v,l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(22px,3.5vw,30px)', color: T.h(dark), letterSpacing: '-0.5px' }}>{v}</div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 11, color: T.muted(dark), marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Dashboard mockup */}
          <div style={{ width: '100%', maxWidth: 860, position: 'relative' }}>
            <div style={{ position: 'absolute', inset: -24, borderRadius: 28, background: 'linear-gradient(135deg,rgba(37,99,235,0.16),rgba(124,58,237,0.12))', filter: 'blur(40px)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', border: `1px solid ${T.bdr(dark)}`, boxShadow: dark?'0 40px 80px rgba(0,0,0,0.65)':'0 40px 80px rgba(0,0,0,0.14)', background: T.surf(dark) }}>
              {/* Browser chrome */}
              <div style={{ height: 40, background: dark?'#040C18':'#F1F5F9', borderBottom: `1px solid ${T.bdr(dark)}`, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 8 }}>
                {['#EF4444','#F59E0B','#22C55E'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                <div style={{ flex: 1, margin: '0 16px', height: 20, borderRadius: 99, background: dark?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', padding: '0 10px' }}>
                  <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 10, color: T.muted(dark) }}>app.salesverse.ai/dashboard</span>
                </div>
              </div>
              {/* App content */}
              <div style={{ display: 'flex', height: 280 }}>
                {/* Sidebar */}
                <div style={{ width: 46, background: dark?'#040C18':'#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', gap: 10 }}>
                  <div style={{ width: 26, height: 26, background: '#2563EB', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkles size={12} color="#fff" /></div>
                  {[BarChart3,Users,TrendingUp,Activity,Brain].map((Icon,i) => (
                    <div key={i} style={{ width: 26, height: 26, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i===0?'rgba(37,99,235,0.22)':'transparent' }}>
                      <Icon size={13} color={i===0?'#60A5FA':'rgba(255,255,255,0.2)'} />
                    </div>
                  ))}
                </div>
                {/* Main */}
                <div style={{ flex: 1, padding: 14, background: dark?'#0C1828':'#F8FAFC', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <p style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 13, color: T.h(dark) }}>Dashboard</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                    {[['Leads','1,284','+12%','#2563EB'],['Revenue','₹24.8L','+8%','#22C55E'],['Won','47','+5%','#7C3AED']].map(([label,val,pct,color]) => (
                      <div key={label} style={{ background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, borderRadius: 10, padding: 10 }}>
                        <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 9, color: T.muted(dark), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                        <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 19, color: T.h(dark), margin: '3px 0' }}>{val}</div>
                        <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 99, background: `${color}18`, color }}>{pct}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ flex: 1, background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, borderRadius: 10, padding: 10 }}>
                    <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 9, fontWeight: 700, color: T.muted(dark), marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Revenue Trend</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 58 }}>
                      {[20,35,28,52,42,65,55,78,62,85,70,100].map((h,i) => (
                        <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: '3px 3px 0 0', background: i===11?'#2563EB':`rgba(37,99,235,${0.12+h/280})` }} />
                      ))}
                    </div>
                  </div>
                  <div style={{ background: dark?'rgba(37,99,235,0.09)':'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.18)', borderRadius: 8, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Sparkles size={11} color="#2563EB" />
                    <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 10, color: T.p(dark) }}><strong style={{ color: '#2563EB' }}>AI:</strong> 3 hot leads need follow-up today</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating AI score card */}
            <div style={{ position: 'absolute', bottom: -16, right: 'clamp(8px,3vw,24px)', padding: '10px 14px', borderRadius: 12, background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, boxShadow: dark?'0 8px 32px rgba(0,0,0,0.5)':'0 8px 32px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#22C55E,#16A34A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 14, color: '#fff' }}>94</div>
              <div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 12, color: T.h(dark) }}>AI Lead Score</div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 10, color: T.muted(dark) }}>Grade A · Hot lead</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   FEATURES
════════════════════════════════════════════════════════════════════ */
function Features({ dark }) {
  const items = [
    { icon:Brain,      title:'AI Lead Scoring',       desc:'Every lead gets a 0–100 score based on 30+ signals — company size, intent, authority, and engagement — updated in real time.',  color:'#2563EB', pill:'Smart'     },
    { icon:Mail,       title:'Email Generation',       desc:'Write personalised cold outreach, follow-ups, and proposals with one click. GPT-4 powered, sales-optimised templates.',           color:'#7C3AED', pill:'GPT-4'    },
    { icon:TrendingUp, title:'Revenue Forecasting',    desc:'30-day revenue forecasts with confidence scores from your live pipeline. Best case, worst case, and weighted predictions.',         color:'#22C55E', pill:'Live'     },
    { icon:Shield,     title:'Enterprise Security',    desc:'Full RBAC, JWT refresh tokens, complete audit logs, and rate limiting. SOC 2 ready out of the box.',                              color:'#F59E0B', pill:'Secure'   },
    { icon:BarChart3,  title:'Analytics Suite',        desc:'Pipeline funnel, lead source ROI, revenue trends, and team performance — all visualised in one real-time dashboard.',              color:'#EF4444', pill:'Insights' },
    { icon:Globe,      title:'Open API',               desc:'RESTful API with webhooks and official SDKs. Integrate SalesVerse with Salesforce, HubSpot, Zapier, and any existing tool.',        color:'#06B6D4', pill:'Open'     },
  ];

  return (
    <section id="features" style={{ background: T.bgAlt(dark), padding: 'clamp(64px,8vw,100px) 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(44px,6vw,72px)' }}>
          <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#2563EB', background: 'rgba(37,99,235,0.09)', border: '1px solid rgba(37,99,235,0.22)', marginBottom: 18 }}>Everything you need</div>
          <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(26px,4.5vw,44px)', color: T.h(dark), letterSpacing: '-1px', marginBottom: 14 }}>Built for modern sales teams</h2>
          <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 'clamp(14px,2vw,17px)', color: T.p(dark), maxWidth: 520, margin: '0 auto', lineHeight: 1.75 }}>
            From first touch to closed deal — SalesVerse automates the busywork so you focus on relationships.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 18 }}>
          {items.map(({ icon:Icon, title, desc, color, pill }) => (
            <div key={title} style={{ background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, borderRadius: 16, padding: 'clamp(18px,3vw,26px)', transition: 'all 0.2s', cursor: 'default' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=`${color}45`; e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=dark?'0 12px 40px rgba(0,0,0,0.4)':'0 12px 40px rgba(0,0,0,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor=T.bdr(dark); e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div style={{ width: 46, height: 46, borderRadius: 13, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} color={color} /></div>
                <span style={{ padding: '3px 9px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 10, fontWeight: 800, background: `${color}12`, color }}>{pill}</span>
              </div>
              <h3 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 15, color: T.h(dark), marginBottom: 9 }}>{title}</h3>
              <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 13, color: T.p(dark), lineHeight: 1.7 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   REVIEWS SLIDER
════════════════════════════════════════════════════════════════════ */
function Reviews({ dark }) {
  const [idx,   setIdx]   = useState(0);
  const timerRef          = useRef(null);

  const reviews = [
    { name:'Priya Sharma',   role:'VP Sales, TechCorp India',       av:'PS', text:'SalesVerse completely transformed our pipeline. The AI lead scoring saved 10+ hours weekly and our close rate jumped from 8% to 23% in just 3 months.' },
    { name:'Arjun Mehta',    role:'Sales Director, GlobalEdge',     av:'AM', text:'The email generation is genuinely impressive. We send hyper-personalised outreach at scale and our reply rates are up 340%. Like having a senior copywriter on call.' },
    { name:'Kavya Nair',     role:'Founder, LaunchPad SaaS',        av:'KN', text:'As a solo founder, SalesVerse is like having an entire sales ops team. The forecasting helped me land our Series A by showing investors clear revenue predictability.' },
    { name:'Rohit Verma',    role:'RevOps Lead, Wipro Tech',        av:'RV', text:'Finally a CRM with no onboarding pain. We were live with real data in under a day. The audit log keeps compliance happy and RBAC is genuinely intuitive.' },
    { name:'Anjali Kapoor',  role:'Enterprise AE, HCL Technologies', av:'AK', text:'I\'ve used Salesforce, HubSpot, and Pipedrive. SalesVerse beats them all on AI capability. My deal cycle dropped 35% — I always follow up at exactly the right moment.' },
  ];

  const go = dir => { clearTimeout(timerRef.current); setIdx(i => (i+dir+reviews.length)%reviews.length); };

  useEffect(() => {
    timerRef.current = setTimeout(() => setIdx(i => (i+1)%reviews.length), 5200);
    return () => clearTimeout(timerRef.current);
  }, [idx]);

  const r = reviews[idx];

  return (
    <section id="reviews" style={{ background: T.bg(dark), padding: 'clamp(64px,8vw,100px) 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(40px,5vw,60px)' }}>
          <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#22C55E', background: 'rgba(34,197,94,0.09)', border: '1px solid rgba(34,197,94,0.22)', marginBottom: 18 }}>Customer love</div>
          <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(24px,4vw,40px)', color: T.h(dark), letterSpacing: '-0.8px', marginBottom: 12 }}>Trusted by 500+ sales teams</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            {[...Array(5)].map((_,i) => <Star key={i} size={16} fill="#F59E0B" color="#F59E0B" />)}
            <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 14, color: T.h(dark), marginLeft: 7 }}>4.9 / 5</span>
            <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 13, color: T.muted(dark), marginLeft: 4 }}>from 500+ reviews</span>
          </div>
        </div>

        <div style={{ maxWidth: 740, margin: '0 auto' }}>
          <div key={idx} className="animate-fade-in" style={{ background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, borderRadius: 18, padding: 'clamp(24px,5vw,44px)', boxShadow: dark?'0 8px 40px rgba(0,0,0,0.35)':'0 8px 40px rgba(0,0,0,0.06)' }}>
            <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
              {[...Array(5)].map((_,i) => <Star key={i} size={15} fill="#F59E0B" color="#F59E0B" />)}
            </div>
            <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 'clamp(14px,2vw,17px)', color: T.p(dark), lineHeight: 1.8, marginBottom: 28, fontStyle: 'italic' }}>"{r.text}"</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#2563EB,#7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 14, color: '#fff', flexShrink: 0 }}>{r.av}</div>
              <div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 14, color: T.h(dark) }}>{r.name}</div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.muted(dark), marginTop: 2 }}>{r.role}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 28 }}>
            <button onClick={() => go(-1)} style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${T.bdr(dark)}`, background: T.surf(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.p(dark), transition: 'all 0.15s' }}>
              <ChevronLeft size={16} />
            </button>
            <div style={{ display: 'flex', gap: 7 }}>
              {reviews.map((_,i) => (
                <button key={i} onClick={() => { clearTimeout(timerRef.current); setIdx(i); }}
                  style={{ height: 6, borderRadius: 99, border: 'none', background: i===idx?'#2563EB':T.bdr(dark), cursor: 'pointer', transition: 'all 0.3s', width: i===idx?24:6 }} />
              ))}
            </div>
            <button onClick={() => go(1)} style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${T.bdr(dark)}`, background: T.surf(dark), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.p(dark), transition: 'all 0.15s' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   PRICING
════════════════════════════════════════════════════════════════════ */
function Pricing({ dark }) {
  const [annual, setAnnual] = useState(true);

  const plans = [
    { name:'Starter',      price:{m:0,   a:0   }, desc:'For solo reps just getting started.',       color:'#64748B', cta:'Start Free',       features:['250 leads','1 user','Basic CRM','Email templates','Community support'],                                                         out:['AI Scoring','Forecasting','API Access']    },
    { name:'Professional', price:{m:2999, a:2399}, desc:'For growing teams who need AI.',            color:'#2563EB', cta:'Start 14-Day Trial', featured:true, features:['Unlimited leads','10 users','AI Lead Scoring','Email generation','Revenue forecasting','Analytics','Priority support','API access'], out:['White-label'] },
    { name:'Enterprise',   price:{m:7999, a:6399}, desc:'For large organisations.',                  color:'#7C3AED', cta:'Contact Sales',      features:['Unlimited everything','Unlimited users','SSO / SAML','Dedicated CSM','SLA guarantee','White-label','Custom integrations'],   out:[]                                          },
  ];

  const fmt = n => n===0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`;

  return (
    <section id="pricing" style={{ background: T.bgAlt(dark), padding: 'clamp(64px,8vw,100px) 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(36px,5vw,56px)' }}>
          <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#7C3AED', background: 'rgba(124,58,237,0.09)', border: '1px solid rgba(124,58,237,0.22)', marginBottom: 18 }}>Transparent pricing</div>
          <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(24px,4vw,42px)', color: T.h(dark), letterSpacing: '-0.8px', marginBottom: 12 }}>Simple plans, powerful results</h2>
          <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 14, color: T.p(dark), marginBottom: 28 }}>No hidden fees · Cancel anytime · All prices in INR</p>
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: 12, gap: 3, background: T.surf(dark), border: `1px solid ${T.bdr(dark)}` }}>
            {[['Monthly',false],['Annual',true]].map(([lbl,val]) => (
              <button key={lbl} onClick={() => setAnnual(val)} style={{ padding: '7px 20px', borderRadius: 9, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 13, cursor: 'pointer', border: 'none', transition: 'all 0.15s', background: annual===val?'#2563EB':'transparent', color: annual===val?'#fff':T.p(dark) }}>
                {lbl} {val && <span style={{ fontSize: 11, color: annual?'#86EFAC':'#22C55E' }}>–20%</span>}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 18, alignItems: 'stretch' }}>
          {plans.map(plan => (
            <div key={plan.name} style={{ background: plan.featured?(dark?'linear-gradient(135deg,#111D2E,#0B1526)':'#EFF6FF'):T.surf(dark), border: `${plan.featured?2:1}px solid ${plan.featured?plan.color:T.bdr(dark)}`, borderRadius: 18, padding: 'clamp(20px,4vw,28px)', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: plan.featured?`0 0 50px ${plan.color}18`:'none', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform='translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform=''}>
              {plan.featured && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', padding: '3px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 10, color: '#fff', background: 'linear-gradient(90deg,#2563EB,#7C3AED)', whiteSpace: 'nowrap' }}>MOST POPULAR</div>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{ width: 9, height: 9, borderRadius: '50%', background: plan.color }} />
                <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 16, color: T.h(dark) }}>{plan.name}</span>
              </div>
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(28px,4vw,38px)', color: T.h(dark), letterSpacing: '-1px' }}>{fmt(plan.price[annual?'a':'m'])}</span>
                {plan.price[annual?'a':'m'] > 0 && <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 13, color: T.muted(dark) }}>/mo</span>}
              </div>
              <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.p(dark), marginBottom: 20, lineHeight: 1.6 }}>{plan.desc}</p>
              <Link to="/register" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px 0', borderRadius: 11, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 13, textDecoration: 'none', marginBottom: 22, transition: 'all 0.15s', background: plan.featured?plan.color:'transparent', color: plan.featured?'#fff':T.p(dark), border: plan.featured?'none':`1.5px solid ${T.bdr(dark)}` }}>
                {plan.cta} <ArrowRight size={13} />
              </Link>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
                {plan.features.map(f => <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 9 }}><CheckCircle size={13} color="#22C55E" /><span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.p(dark) }}>{f}</span></div>)}
                {plan.out.map(f => <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, opacity: 0.35 }}><span style={{ width: 13, textAlign: 'center', fontSize: 13, color: T.muted(dark) }}>—</span><span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.muted(dark) }}>{f}</span></div>)}
              </div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.muted(dark), marginTop: 28 }}>All plans include 256-bit encryption, daily backups, and 99.9% uptime SLA.</p>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   ABOUT
════════════════════════════════════════════════════════════════════ */
function About({ dark }) {
  return (
    <section id="about" style={{ background: T.bg(dark), padding: 'clamp(64px,8vw,100px) 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 'clamp(36px,6vw,72px)', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#2563EB', background: 'rgba(37,99,235,0.09)', border: '1px solid rgba(37,99,235,0.22)', marginBottom: 20 }}>Our story</div>
            <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(24px,4vw,38px)', color: T.h(dark), letterSpacing: '-0.5px', marginBottom: 18, lineHeight: 1.2 }}>Built for India's sales teams</h2>
            {['SalesVerse was born from frustration. Our founders spent years manually updating CRM records and guessing which leads to prioritise — while their tools got smarter about everything except selling.',
              'In 2023 we built the CRM India\'s sales teams always wished existed. AI handles the busywork; you close the deals.',
              'Today we serve 500+ teams across 40+ countries. Proudly profitable and obsessed with your quota.'].map((p,i) => (
              <p key={i} style={{ fontFamily: 'Manrope,sans-serif', fontSize: 'clamp(13px,1.8vw,15px)', color: T.p(dark), lineHeight: 1.8, marginBottom: 14 }}>{p}</p>
            ))}
            <div style={{ display: 'flex', gap: 'clamp(20px,4vw,40px)', marginTop: 28, flexWrap: 'wrap' }}>
              {[['2023','Founded'],['500+','Customers'],['40+','Countries'],['99.9%','Uptime']].map(([v,l]) => (
                <div key={l}>
                  <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(22px,3vw,28px)', color: T.h(dark), letterSpacing: '-0.5px' }}>{v}</div>
                  <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 11, color: T.muted(dark), marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[{icon:Zap,title:'Lightning Fast',desc:'Sub-100ms API. No slow page loads.'},{icon:Shield,title:'Privacy First',desc:'GDPR + DPDP compliant. Your data is never used to train models.'},{icon:Users,title:'Team-first',desc:'RBAC, shared dashboards, collaboration built in.'},{icon:Globe,title:'India-ready',desc:'INR pricing, IST timezone, DPDP compliant.'}].map(({ icon:Icon, title, desc }) => (
              <div key={title} style={{ background: T.surf(dark), border: `1px solid ${T.bdr(dark)}`, borderRadius: 14, padding: 'clamp(16px,3vw,22px)' }}>
                <div style={{ width: 38, height: 38, background: 'rgba(37,99,235,0.10)', borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}><Icon size={18} color="#2563EB" /></div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 13, color: T.h(dark), marginBottom: 6 }}>{title}</div>
                <div style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: T.p(dark), lineHeight: 1.65 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   FAQ
════════════════════════════════════════════════════════════════════ */
function FAQ({ dark }) {
  const [open, setOpen] = useState(null);
  const faqs = [
    { q:'Do I need a credit card to start?',         a:'No. The Starter plan is completely free forever. Professional and Enterprise plans include a 14-day free trial before any charge.' },
    { q:'How does AI lead scoring work?',            a:'Our AI analyses 30+ signals — company firmographics, contact authority, engagement signals, and source quality. Each lead gets a live 0–100 score. Add your OpenAI key for GPT-4 powered personalised scoring.' },
    { q:'Can I import data from my existing CRM?',   a:'Yes. We support CSV/Excel imports for leads, contacts, and deals. Native integrations with Salesforce, HubSpot, and Pipedrive include bi-directional sync.' },
    { q:'Is my data DPDP compliant?',                a:'All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We host on AWS Mumbai region and comply with India\'s DPDP Act. Your data is never sold or used to train AI models.' },
    { q:'How many users on each plan?',              a:'Starter: 1 user. Professional: up to 10 users (add more at ₹499/user/mo). Enterprise: unlimited users with full RBAC.' },
    { q:'Does the AI work without an OpenAI key?',   a:'Yes — SalesVerse includes a built-in knowledge base (offline mode) covering CRM frameworks, email templates, and sales best practices. Add your own OpenAI key for GPT-4 personalised responses.' },
    { q:'What\'s included in the free trial?',       a:'The 14-day Professional trial includes everything — unlimited leads, AI scoring, email generation, forecasting, and priority support. No feature gates, no credit card.' },
    { q:'Can I cancel anytime?',                     a:'Yes, cancel with one click from account settings. Annual plans receive a pro-rated refund for unused months. No cancellation fees.' },
  ];
  return (
    <section id="faq" style={{ background: T.bgAlt(dark), padding: 'clamp(64px,8vw,100px) 0' }}>
      <div style={{ maxWidth: 780, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(36px,5vw,56px)' }}>
          <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, fontFamily: 'Manrope,sans-serif', fontSize: 12, fontWeight: 700, color: '#F59E0B', background: 'rgba(245,158,11,0.09)', border: '1px solid rgba(245,158,11,0.22)', marginBottom: 18 }}>FAQ</div>
          <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(24px,4vw,40px)', color: T.h(dark), letterSpacing: '-0.8px', marginBottom: 12 }}>Frequently asked questions</h2>
          <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 14, color: T.p(dark) }}>
            Can't find your answer?{' '}
            <a href="mailto:support@salesverse.ai" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 700 }}>Email our team</a>
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {faqs.map((f,i) => (
            <div key={i} style={{ background: T.surf(dark), border: `1px solid ${open===i?'#2563EB':T.bdr(dark)}`, borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s' }}>
              <button onClick={() => setOpen(open===i?null:i)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'clamp(14px,2.5vw,18px) clamp(14px,3vw,22px)', background: 'none', border: 'none', cursor: 'pointer', gap: 16, textAlign: 'left' }}>
                <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 'clamp(13px,1.8vw,14px)', color: T.h(dark) }}>{f.q}</span>
                <ChevronDown size={15} color={T.muted(dark)} style={{ transition: 'transform 0.2s', transform: open===i?'rotate(180deg)':'', flexShrink: 0 }} />
              </button>
              {open===i && (
                <div style={{ padding: '0 clamp(14px,3vw,22px) clamp(14px,2.5vw,18px)' }} className="animate-fade-in">
                  <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 13, color: T.p(dark), lineHeight: 1.75 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   CTA + FOOTER
════════════════════════════════════════════════════════════════════ */
function CTA({ dark }) {
  return (
    <section style={{ background: T.bg(dark), padding: 'clamp(48px,6vw,80px) 0' }}>
      <div style={{ maxWidth: 940, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
        <div style={{ borderRadius: 24, padding: 'clamp(36px,6vw,60px) clamp(24px,5vw,56px)', textAlign: 'center', position: 'relative', overflow: 'hidden', background: dark?'linear-gradient(135deg,#0F1E35,#0B1526)':'linear-gradient(135deg,#EFF6FF,#F0EBFF)', border: `1px solid ${dark?'rgba(37,99,235,0.18)':'rgba(37,99,235,0.22)'}` }}>
          <div style={{ position: 'absolute', top: -80, left: '20%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle,rgba(37,99,235,0.15),transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ width: 52, height: 52, background: 'rgba(37,99,235,0.12)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}><Sparkles size={24} color="#2563EB" /></div>
            <h2 style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 'clamp(24px,4vw,40px)', color: T.h(dark), marginBottom: 14, letterSpacing: '-0.5px' }}>Ready to supercharge your sales?</h2>
            <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 'clamp(14px,2vw,17px)', color: T.p(dark), marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
              Join 500+ Indian sales teams closing more deals with AI. Start free — no credit card, no setup fees.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(11px,2vw,13px) clamp(22px,3vw,32px)', borderRadius: 12, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 'clamp(13px,1.8vw,15px)', color: '#fff', textDecoration: 'none', background: 'linear-gradient(135deg,#2563EB,#7C3AED)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)' }}>
                Sign Up for Free <ArrowRight size={15} />
              </Link>
              <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: 'clamp(11px,2vw,13px) clamp(20px,3vw,28px)', borderRadius: 12, fontFamily: 'Manrope,sans-serif', fontWeight: 700, fontSize: 'clamp(13px,1.8vw,15px)', color: T.p(dark), textDecoration: 'none', background: 'transparent', border: `1.5px solid ${T.bdr(dark)}` }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ dark }) {
  const cols = {
    Product: ['Features','Pricing','Changelog','Roadmap','API Docs'],
    Company: ['About Us','Blog','Careers','Press Kit','Contact'],
    Legal:   ['Privacy Policy','Terms of Service','DPDP Compliance','Cookie Policy','Security'],
    Support: ['Help Centre','Community','Status Page','Contact Sales','System Status'],
  };
  return (
    <footer style={{ background: '#050C18', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 'clamp(44px,6vw,64px) clamp(16px,4vw,32px) clamp(24px,4vw,40px)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(130px,100%),1fr))', gap: 'clamp(28px,4vw,44px)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
              <div style={{ width: 30, height: 30 }}><img src="/logo.svg" alt="SalesVerse" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>
              <span style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 15 }}><span style={{ color: '#60A5FA' }}>Sales</span><span style={{ color: '#2DD4BF' }}>Verse</span></span>
            </div>
            <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: '#3D566E', lineHeight: 1.75, marginBottom: 18 }}>
              The AI-powered CRM for India's modern sales teams.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {[[Twitter,'#1DA1F2'],[Linkedin,'#0A66C2'],[Github,'#94A3B8']].map(([Icon,hc],i) => (
                <a key={i} href="#" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', color: '#3D566E', textDecoration: 'none' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor=`${hc}55`; e.currentTarget.style.background=`${hc}14`; e.currentTarget.style.color=hc; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.08)'; e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#3D566E'; }}>
                  <Icon size={14} />
                </a>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.18)', width: 'fit-content' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} className="animate-pulse-soft" />
              <span style={{ fontFamily: 'Manrope,sans-serif', fontSize: 10, fontWeight: 700, color: '#22C55E' }}>All systems operational</span>
            </div>
          </div>
          {Object.entries(cols).map(([section, items]) => (
            <div key={section}>
              <p style={{ fontFamily: 'Manrope,sans-serif', fontWeight: 800, fontSize: 10, color: '#56677A', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.09em' }}>{section}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map(item => (
                  <li key={item}>
                    <a href="#" style={{ fontFamily: 'Manrope,sans-serif', fontSize: 13, color: '#3D566E', textDecoration: 'none', transition: 'color 0.15s' }}
                      onMouseEnter={e => e.target.style.color='#7B93B0'}
                      onMouseLeave={e => e.target.style.color='#3D566E'}>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 'clamp(28px,4vw,48px)', paddingTop: 'clamp(18px,3vw,28px)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <p style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: '#243450' }}>© 2025 SalesVerse, Inc. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy','Terms','Security'].map(l => (
              <a key={l} href="#" style={{ fontFamily: 'Manrope,sans-serif', fontSize: 12, color: '#243450', textDecoration: 'none', transition: 'color 0.15s' }}
                onMouseEnter={e => e.target.style.color='#3D566E'}
                onMouseLeave={e => e.target.style.color='#243450'}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ════════════════════════════════════════════════════════════════════
   MAIN EXPORT
════════════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const [dark, toggleTheme] = useHomeTheme();
  return (
    <div style={{ fontFamily: 'Manrope,sans-serif', background: T.bg(dark), overflowX: 'hidden' }}>
      <Navbar dark={dark} toggleTheme={toggleTheme} />
      <Hero    dark={dark} />
      <Features dark={dark} />
      <Reviews  dark={dark} />
      <Pricing  dark={dark} />
      <About    dark={dark} />
      <FAQ      dark={dark} />
      <CTA      dark={dark} />
      <Footer   dark={dark} />
    </div>
  );
}
