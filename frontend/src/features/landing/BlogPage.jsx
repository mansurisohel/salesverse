import { useState, useEffect } from 'react';
import { ArrowRight, Clock, Tag, User, TrendingUp, Target, Brain, BarChart3 } from 'lucide-react';
import SiteNav from '../../components/site/SiteNav';
import SiteFooter from '../../components/site/SiteFooter';
import { C } from '../landing/colors';

const POSTS = [
  {
    id: 1, slug: 'ai-lead-scoring-b2b-india',
    category: 'AI & CRM',
    icon: Brain,
    title: 'How AI Lead Scoring is Changing B2B Sales in India',
    excerpt: 'Traditional lead scoring relies on gut feel and arbitrary point systems. We explain how signal-based AI scoring using company size, title seniority, engagement, and source quality creates a 40% better prioritization model for Indian SMBs.',
    author: 'Kavita Rao', authorRole: 'VP Product', date: 'June 10, 2025', readTime: 7,
    tags: ['Lead Scoring', 'AI', 'B2B'],
    featured: true,
  },
  {
    id: 2, slug: 'crm-adoption-sales-team',
    category: 'Sales Strategy',
    icon: Target,
    title: '5 Reasons Your Sales Team Ignores the CRM (and How to Fix It)',
    excerpt: "CRM adoption failure is not a technology problem — it's a workflow problem. We break down the five most common reasons reps abandon their CRM and share the design decisions we made in SalesVerse to solve each one.",
    author: 'Arjun Nair', authorRole: 'Sales Manager', date: 'May 28, 2025', readTime: 6,
    tags: ['CRM', 'Sales Ops', 'Adoption'],
    featured: false,
  },
  {
    id: 3, slug: 'pipeline-review-best-practices',
    category: 'Sales Strategy',
    icon: TrendingUp,
    title: 'The Weekly Pipeline Review: A Framework for Indian Sales Managers',
    excerpt: 'A good pipeline review separates deal coaching from data auditing. Here is the exact 45-minute framework we recommend — including the three questions you must ask about every deal sitting in the same stage for more than 14 days.',
    author: 'Sohel Mansuri', authorRole: 'Founder', date: 'May 14, 2025', readTime: 9,
    tags: ['Pipeline', 'Management', 'Process'],
    featured: false,
  },
  {
    id: 4, slug: 'crm-analytics-revenue-forecasting',
    category: 'Analytics',
    icon: BarChart3,
    title: 'CRM Analytics That Actually Help You Hit Quota',
    excerpt: 'Dashboards are not analytics. Real analytics change your behavior. We look at the five CRM metrics that have the strongest correlation with quota attainment across Indian B2B sales teams with 3–20 reps.',
    author: 'Kavita Rao', authorRole: 'VP Product', date: 'April 30, 2025', readTime: 8,
    tags: ['Analytics', 'Revenue', 'Forecasting'],
    featured: false,
  },
  {
    id: 5, slug: 'cold-email-outreach-india',
    category: 'Outreach',
    icon: Target,
    title: 'Cold Email Outreach for Indian B2B: What Works in 2025',
    excerpt: 'Open rates have dropped, but reply rates for well-targeted cold emails remain strong in Indian enterprise sales. We share the five-line template our customers report the highest reply rates with, and why keeping it short wins.',
    author: 'Arjun Nair', authorRole: 'Sales Manager', date: 'April 15, 2025', readTime: 5,
    tags: ['Outreach', 'Email', 'Sales'],
    featured: false,
  },
  {
    id: 6, slug: 'saas-crm-vs-custom-build',
    category: 'AI & CRM',
    icon: Brain,
    title: 'SaaS CRM vs Custom Build: A Decision Framework for Indian Startups',
    excerpt: 'Every growing startup eventually asks whether to buy a CRM or build one internally. We lay out the honest cost model for both — including the hidden costs of internal maintenance that most engineering leaders underestimate by 3×.',
    author: 'Sohel Mansuri', authorRole: 'Founder', date: 'March 22, 2025', readTime: 11,
    tags: ['CRM', 'Startups', 'Engineering'],
    featured: false,
  },
];

const CATEGORIES = ['All', ...new Set(POSTS.map(p => p.category))];

function PostCard({ post, dark, large = false }) {
  const Icon = post.icon;
  return (
    <div style={{
      background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`,
      borderRadius: 16, padding: large ? 28 : 22, display: 'flex', flexDirection: 'column', gap: 12,
      cursor: 'pointer', transition: 'box-shadow 0.15s, transform 0.15s',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(43,74,110,0.10)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, color: '#2B4A6E', background: 'rgba(43,74,110,0.1)', border: '1px solid rgba(43,74,110,0.15)' }}>
          <Icon size={11} /> {post.category}
        </span>
        {post.featured && (
          <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 10, fontWeight: 800, color: '#D97706', background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.2)', letterSpacing: '0.03em' }}>FEATURED</span>
        )}
      </div>
      <h2 style={{ fontWeight: 800, fontSize: large ? 22 : 16, color: C.h(dark), lineHeight: 1.3, margin: 0 }}>{post.title}</h2>
      <p style={{ fontSize: 14, color: C.p(dark), lineHeight: 1.6, margin: 0, flex: 1 }}>{post.excerpt}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {post.tags.map(t => (
          <span key={t} style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, color: C.sub(dark), background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}>
            #{t}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: `1px solid ${C.cardBdr(dark)}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#2B4A6E,#3F7268)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={13} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: C.h(dark), margin: 0 }}>{post.author}</p>
            <p style={{ fontSize: 11, color: C.sub(dark), margin: 0 }}>{post.date}</p>
          </div>
        </div>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: C.sub(dark) }}>
          <Clock size={12} /> {post.readTime} min read
        </span>
      </div>
    </div>
  );
}

export default function BlogPage() {
  const [dark, setDark]       = useState(() => localStorage.getItem('lp-theme') === 'dark');
  const [category, setCategory] = useState('All');
  useEffect(() => { localStorage.setItem('lp-theme', dark ? 'dark' : 'light'); }, [dark]);

  const featured = POSTS.find(p => p.featured);
  const rest = POSTS.filter(p =>
    !p.featured && (category === 'All' || p.category === category)
  );

  return (
    <div style={{ fontFamily: 'Manrope, DM Sans, sans-serif', minHeight: '100vh', background: C.sectionA(dark) }}>
      <SiteNav dark={dark} setDark={setDark} />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '120px 24px 88px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <h1 style={{ fontWeight: 800, fontSize: 'clamp(30px,5vw,46px)', color: C.h(dark), marginBottom: 12, letterSpacing: '-0.5px' }}>
            The SalesVerse Blog
          </h1>
          <p style={{ fontSize: 16, color: C.p(dark), maxWidth: 520, margin: '0 auto', lineHeight: 1.6 }}>
            Sales strategy, CRM best practices, and AI insights for Indian B2B teams.
          </p>
        </div>

        {/* Featured */}
        {featured && (
          <div style={{ marginBottom: 44 }}>
            <PostCard post={featured} dark={dark} large />
          </div>
        )}

        {/* Category filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          <Tag size={14} color={C.sub(dark)} />
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ padding: '6px 14px', borderRadius: 99, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', border: `1px solid ${category === c ? '#2B4A6E' : C.cardBdr(dark)}`, background: category === c ? 'rgba(43,74,110,0.10)' : 'transparent', color: category === c ? '#2B4A6E' : C.p(dark), transition: 'all 0.15s' }}>
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(300px,100%),1fr))', gap: 20 }}>
          {rest.map(post => <PostCard key={post.id} post={post} dark={dark} />)}
        </div>

        {rest.length === 0 && (
          <p style={{ textAlign: 'center', color: C.p(dark), padding: '60px 0' }}>No posts in this category yet.</p>
        )}

        {/* Newsletter CTA */}
        <div style={{ marginTop: 64, background: C.sectionB(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 18, padding: 36, textAlign: 'center' }}>
          <h3 style={{ fontWeight: 800, fontSize: 20, color: C.h(dark), marginBottom: 8 }}>Get articles in your inbox</h3>
          <p style={{ fontSize: 14, color: C.p(dark), marginBottom: 20 }}>New posts every 2 weeks. No spam, unsubscribe anytime.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', maxWidth: 440, margin: '0 auto', flexWrap: 'wrap' }}>
            <input type="email" placeholder="you@company.com"
              style={{ flex: 1, minWidth: 200, background: C.cardBg(dark), border: `1px solid ${C.cardBdr(dark)}`, borderRadius: 9, padding: '10px 14px', fontSize: 14, color: C.h(dark), outline: 'none', fontFamily: 'Manrope,sans-serif' }} />
            <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#2B4A6E', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 18px', fontWeight: 700, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Subscribe <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
