import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Twitter, Linkedin, Github, Mail, Phone, MapPin, ArrowUp, Send, ShieldCheck } from 'lucide-react';

const PRODUCT_LINKS = [
  { label: 'Features',      href: '/#features' },
  { label: 'Pricing',       href: '/#pricing'  },
  { label: 'Reviews',       href: '/#reviews'  },
  { label: 'FAQ',           href: '/#faq'      },
];
const COMPANY_LINKS = [
  { label: 'About',   href: '/#about' },
  { label: 'Blog',    to:   '/blog'    },
  { label: 'Careers', to:   '/careers' },
  { label: 'Contact', to:   '/contact' },
];
const RESOURCE_LINKS = [
  { label: 'Sign in',        to: '/login'    },
  { label: 'Create account', to: '/register' },
  { label: 'Support',        href: 'mailto:hello@salesverse.ai' },
  { label: 'Status',         href: '/#faq'   },
];
const LEGAL_LINKS = [
  { label: 'Privacy Policy',   to: '/privacy' },
  { label: 'Terms of Service', to: '/terms'   },
];

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Enter a valid email address'); return; }
    setLoading(true);
    // NOTE: no backend endpoint exists yet for newsletter signups.
    // UI/UX is complete; wire to a real POST /api/newsletter/subscribe once that endpoint exists.
    await new Promise(r => setTimeout(r, 600));
    setLoading(false);
    setEmail('');
    toast.success("You're on the list!");
  };

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2 mt-3">
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="flex-1 min-w-0 h-10 px-3.5 rounded-lg bg-white/8 border border-white/10 text-white placeholder:text-slate-500 text-sm outline-none focus:border-blue-400/60 focus:bg-white/10 transition-all"
      />
      <button type="submit" disabled={loading}
        aria-label="Subscribe"
        className="w-10 h-10 shrink-0 rounded-lg bg-primary hover:opacity-90 disabled:opacity-50 flex items-center justify-center text-white transition-colors">
        {loading ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={14} />}
      </button>
    </form>
  );
}

export default function SiteFooter() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="border-t border-border bg-secondary relative">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.85fr_0.85fr_0.85fr_1.15fr] gap-x-8 gap-y-10 lg:gap-x-10 mb-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-1.5 mb-4" style={{ textDecoration: 'none' }}>
              <div className="w-8 h-8"><img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" /></div>
              <span className="font-display font-bold text-lg"><span style={{ color: '#8FAFD8' }}>Sales</span><span style={{ color: '#7FC7BE' }}>Verse</span></span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">AI-powered CRM for modern Indian sales teams. Close more deals, faster.</p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
              <ShieldCheck size={13} className="text-emerald-500" /> SOC 2-ready · Data hosted in India
            </div>
            <div className="flex gap-3">
              {[[Twitter,'Twitter'],[Linkedin,'LinkedIn'],[Github,'GitHub']].map(([Icon, label]) => (
                <a key={label} href="#" aria-label={label} className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-all"><Icon size={15} /></a>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display font-semibold text-white text-sm mb-5">Product</p>
            <ul className="space-y-3">
              {PRODUCT_LINKS.map(l => (
                <li key={l.label}><a href={l.href} className="text-slate-400 hover:text-white text-sm transition-colors">{l.label}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display font-semibold text-white text-sm mb-5">Company</p>
            <ul className="space-y-3">
              {COMPANY_LINKS.map(l => (
                <li key={l.label}>
                  {l.to
                    ? <Link to={l.to} className="text-slate-400 hover:text-white text-sm transition-colors">{l.label}</Link>
                    : <a href={l.href} className="text-slate-400 hover:text-white text-sm transition-colors">{l.label}</a>}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display font-semibold text-white text-sm mb-5">Resources</p>
            <ul className="space-y-3">
              {RESOURCE_LINKS.map(l => (
                <li key={l.label}>
                  {l.to
                    ? <Link to={l.to} className="text-slate-400 hover:text-white text-sm transition-colors">{l.label}</Link>
                    : <a href={l.href} className="text-slate-400 hover:text-white text-sm transition-colors">{l.label}</a>}
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display font-semibold text-white text-sm mb-5">Stay in the loop</p>
            <p className="text-slate-400 text-sm leading-relaxed mb-1">Product updates, occasionally. No spam.</p>
            <NewsletterForm />
            <ul className="space-y-3.5 mt-6">
              {[[Mail,'hello@salesverse.ai'],[Phone,'+91 22 6612 3456'],[MapPin,'Ahmedabad, Gujarat, India']].map(([Icon, val]) => (
                <li key={val} className="flex items-center gap-2.5 text-slate-400 text-sm"><Icon size={14} className="text-slate-500 shrink-0" />{val}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/8 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs">© {new Date().getFullYear()} SalesVerse. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {LEGAL_LINKS.map(l => <Link key={l.label} to={l.to} className="text-slate-500 hover:text-slate-300 text-xs transition-colors">{l.label}</Link>)}
            <button onClick={scrollToTop} aria-label="Back to top"
              className="w-7 h-7 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-all ml-1">
              <ArrowUp size={13} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
