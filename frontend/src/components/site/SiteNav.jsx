import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Menu, X, ArrowRight } from 'lucide-react';
import { C } from '../../features/landing/colors';

const NAV_LINKS = [
  { label: 'Features', href: '/#features' },
  { label: 'Pricing',  href: '/#pricing'  },
  { label: 'About',    href: '/#about'    },
  { label: 'FAQ',      href: '/#faq'      },
];

export default function SiteNav({ dark, setDark }) {
  const [mobileMenuOpen, setMobile] = useState(false);
  const navBg  = dark ? 'rgba(6,13,24,0.92)' : 'rgba(255,255,255,0.92)';
  const navBdr = dark ? 'rgba(255,255,255,0.07)' : 'rgba(120,98,40,0.12)';

  return (
    <nav style={{ background: navBg, borderBottom: `1px solid ${navBdr}` }} className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md h-16 flex items-center">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 w-full flex items-center justify-between gap-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 shrink-0" style={{ textDecoration: 'none' }}>
          <div className="w-9 h-9">
            <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
          </div>
          <span className="font-extrabold text-[17px] tracking-tight">
            <span style={{ color: dark ? '#8FAFD8' : '#3D5878' }}>Sales</span><span style={{ color: dark ? '#7FC7BE' : '#4B8F86' }}>Verse</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href}
              style={{ color: C.p(dark) }}
              className="px-3.5 py-2 rounded-lg font-semibold text-[14px] transition-colors"
              onMouseEnter={e => { e.currentTarget.style.color = C.h(dark); e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = C.p(dark); e.currentTarget.style.background = 'transparent'; }}>
              {l.label}
            </a>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2">
            <Link to="/login" style={{ color: C.p(dark) }} className="px-3.5 py-2 rounded-lg font-bold text-[13px]">Sign In</Link>
            <Link to="/register"
              style={{ background: 'linear-gradient(135deg,#2B4A6E,#1E3A5A)', boxShadow: '0 2px 10px rgba(43,74,110,0.3)' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-bold text-[13px] text-white whitespace-nowrap">
              Get Started Free <ArrowRight size={13} />
            </Link>
          </div>
          <button onClick={() => setDark(d => !d)}
            style={{
              background: dark
                ? 'linear-gradient(135deg,#1E293B,#0F172A)'
                : 'linear-gradient(135deg,#DBEAFE,#F0F9FF)',
              border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(37,99,235,0.18)'}`,
            }}
            className="relative w-[52px] h-8 rounded-full shrink-0 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            aria-label="Toggle dark mode"
            aria-pressed={dark}>
            {/* background icons */}
            <Sun size={12} className="absolute left-[7px] top-1/2 -translate-y-1/2 transition-opacity duration-300" style={{ opacity: dark ? 0.35 : 0, color: '#F59E0B' }} />
            <Moon size={12} className="absolute right-[7px] top-1/2 -translate-y-1/2 transition-opacity duration-300" style={{ opacity: dark ? 0 : 0.35, color: '#64748B' }} />
            {/* sliding knob */}
            <span
              className="absolute top-[3px] w-[26px] h-[26px] rounded-full flex items-center justify-center shadow-md transition-all duration-300 ease-out"
              style={{
                left: dark ? '23px' : '3px',
                background: dark ? 'linear-gradient(135deg,#334155,#1E293B)' : 'linear-gradient(135deg,#FFFFFF,#F1F5F9)',
                boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.4)' : '0 2px 6px rgba(0,0,0,0.15)',
              }}>
              {dark
                ? <Moon size={13} color="#93C5FD" fill="#93C5FD" />
                : <Sun size={13} color="#F59E0B" fill="#FDE68A" />}
            </span>
          </button>
          <button onClick={() => setMobile(o => !o)}
            style={{ border: `1px solid ${navBdr}` }}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
            {mobileMenuOpen ? <X size={18} color={C.p(dark)} /> : <Menu size={18} color={C.p(dark)} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div style={{ background: dark ? '#060D18' : '#FFFFFF', borderBottom: `1px solid ${navBdr}`, top: 64 }}
          className="md:hidden absolute left-0 right-0 px-4 py-3 flex flex-col gap-1 shadow-lg">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href} onClick={() => setMobile(false)}
              style={{ color: C.p(dark) }} className="px-3 py-3 rounded-lg font-semibold text-[15px]">{l.label}</a>
          ))}
          <div style={{ borderTop: `1px solid ${navBdr}` }} className="mt-2 pt-3 flex flex-col gap-2">
            <Link to="/login" onClick={() => setMobile(false)}
              style={{ color: C.p(dark), border: `1px solid ${navBdr}` }}
              className="py-3 rounded-lg font-bold text-[14px] text-center">Sign In</Link>
            <Link to="/register" onClick={() => setMobile(false)}
              style={{ background: '#2B4A6E' }}
              className="py-3 rounded-lg font-bold text-[14px] text-center text-white">Get Started Free</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
