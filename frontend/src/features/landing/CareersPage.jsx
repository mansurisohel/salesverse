import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, Clock, ArrowRight, Heart, Zap, Users, GraduationCap } from 'lucide-react';
import SiteNav from '../../components/site/SiteNav';
import SiteFooter from '../../components/site/SiteFooter';
import { C } from '../landing/colors';

const PERKS = [
  { icon: Heart,          title: 'Health insurance',     desc: 'Full coverage for you and your family' },
  { icon: Zap,            title: 'Remote-friendly',      desc: 'Work from Mumbai HQ or anywhere in India' },
  { icon: GraduationCap,  title: 'Learning budget',      desc: '₹50,000/year for courses, books, and conferences' },
  { icon: Users,          title: 'Small, senior team',   desc: 'Direct impact — no layers of bureaucracy' },
];

const JOBS = [
  { title: 'Senior Full-Stack Engineer',    dept: 'Engineering', location: 'Mumbai · Hybrid', type: 'Full-time',
    desc: 'Own features end-to-end across our React/Node CRM platform, from data modeling to polished UI.' },
  { title: 'Product Designer (UI/UX)',      dept: 'Design',      location: 'Remote, India',    type: 'Full-time',
    desc: 'Shape the look and feel of SalesVerse — from the dashboard to the AI Suite experience.' },
  { title: 'Sales Development Representative', dept: 'Sales',    location: 'Bengaluru',        type: 'Full-time',
    desc: 'Be the first conversation prospects have with SalesVerse. Qualify inbound leads and book demos.' },
  { title: 'Customer Success Manager',      dept: 'Customer Success', location: 'Mumbai',       type: 'Full-time',
    desc: 'Help our customers get real value fast — onboarding, training, and renewal conversations.' },
  { title: 'DevOps Engineer',               dept: 'Engineering', location: 'Remote, India',    type: 'Full-time',
    desc: 'Own our CI/CD, infrastructure, and observability as we scale to thousands of sales teams.' },
  { title: 'Content Marketing Manager',     dept: 'Marketing',   location: 'Remote, India',    type: 'Contract',
    desc: 'Write the case studies, guides, and campaigns that help Indian B2B teams discover SalesVerse.' },
];

const DEPARTMENTS = ['All', ...new Set(JOBS.map(j => j.dept))];

export default function CareersPage() {
  const [dark, setDark] = useState(() => localStorage.getItem('lp-theme') === 'dark');
  useEffect(() => { localStorage.setItem('lp-theme', dark ? 'dark' : 'light'); }, [dark]);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  const visibleJobs = filter === 'All' ? JOBS : JOBS.filter(j => j.dept === filter);

  const applyTo = (job) => {
    navigate('/contact', { state: { prefillSubject: 'careers', prefillMessage: `Hi, I'd like to apply for the ${job.title} role.` } });
  };

  return (
    <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', minHeight: '100vh', background: C.sectionA(dark) }}>
      <SiteNav dark={dark} setDark={setDark} />

      {/* Hero */}
      <div style={{ background: C.sectionA(dark), padding: '128px 24px 64px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 99, marginBottom: 20, background: 'rgba(43,74,110,0.1)', border: '1px solid rgba(43,74,110,0.2)' }}>
          <Briefcase size={13} color="#2B4A6E" />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#2B4A6E' }}>We're hiring</span>
        </div>
        <h1 style={{ fontWeight: 800, fontSize: 'clamp(32px,5vw,48px)', color: C.h(dark), marginBottom: 14, letterSpacing: '-0.5px' }}>
          Build the future of CRM for India
        </h1>
        <p style={{ fontSize: 16, color: C.p(dark), maxWidth: 560, margin: '0 auto', lineHeight: 1.6 }}>
          We're a small, senior team building AI-native sales tools for Indian B2B teams. Join us early.
        </p>
      </div>

      {/* Perks */}
      <div style={{ background: C.sectionB(dark), padding: '56px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))', gap: 20 }}>
          {PERKS.map(({ icon: Icon, title, desc }) => (
            <div key={title} style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 14, padding: 20 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(43,74,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <Icon size={17} color="#2B4A6E" />
              </div>
              <p style={{ fontWeight: 700, fontSize: 14, color: C.h(dark), marginBottom: 4 }}>{title}</p>
              <p style={{ fontSize: 12.5, color: C.p(dark), lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Open roles */}
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '64px 24px 96px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <h2 style={{ fontWeight: 800, fontSize: 24, color: C.h(dark) }}>Open positions</h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {DEPARTMENTS.map(d => (
              <button key={d} onClick={() => setFilter(d)}
                style={{ padding: '6px 14px', borderRadius: 99, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', border: `1px solid ${filter === d ? '#2B4A6E' : C.cardBdr(dark)}`, background: filter === d ? 'rgba(43,74,110,0.1)' : 'transparent', color: filter === d ? '#2B4A6E' : C.p(dark) }}>
                {d}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {visibleJobs.map(job => (
            <div key={job.title} style={{ background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 14, padding: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <p style={{ fontWeight: 700, fontSize: 16, color: C.h(dark), marginBottom: 6 }}>{job.title}</p>
                <p style={{ fontSize: 13, color: C.p(dark), marginBottom: 10, lineHeight: 1.5 }}>{job.desc}</p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.sub(dark) }}><Briefcase size={12} />{job.dept}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.sub(dark) }}><MapPin size={12} />{job.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.sub(dark) }}><Clock size={12} />{job.type}</span>
                </div>
              </div>
              <button onClick={() => applyTo(job)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg,#2B4A6E,#1E3A5A)', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 18px', fontWeight: 700, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(43,74,110,0.3)' }}>
                Apply <ArrowRight size={13} />
              </button>
            </div>
          ))}
          {visibleJobs.length === 0 && (
            <p style={{ textAlign: 'center', color: C.p(dark), padding: '40px 0' }}>No open roles in this department right now.</p>
          )}
        </div>

        <div style={{ marginTop: 32, textAlign: 'center', padding: 24, background: C.sectionB(dark), borderRadius: 14 }}>
          <p style={{ fontSize: 14, color: C.p(dark) }}>
            Don't see a fit? <span onClick={() => navigate('/contact')} style={{ color: '#2B4A6E', fontWeight: 700, cursor: 'pointer' }}>Reach out anyway</span> — we're always open to meeting good people.
          </p>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
