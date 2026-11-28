import { useState, useRef, useEffect } from 'react';
import { Sparkles, Mail, FileText, TrendingUp, MessageSquare, Send, Copy, Check, RefreshCw, Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-light';
import js from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import ts from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import py from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

[['javascript', js], ['js', js], ['typescript', ts], ['ts', ts], ['jsx', jsx], ['python', py], ['py', py],
 ['sql', sql], ['json', json], ['bash', bash], ['sh', bash], ['css', css], ['html', markup], ['xml', markup]]
  .forEach(([name, lang]) => SyntaxHighlighter.registerLanguage(name, lang));
import api from '../../services/api/axios';
import toast from 'react-hot-toast';

const TABS = [
  { key: 'assistant', label: 'CRM Assistant',   icon: MessageSquare },
  { key: 'email',     label: 'Email Writer',    icon: Mail },
  { key: 'meeting',   label: 'Meeting Summary', icon: FileText },
  { key: 'forecast',  label: 'Sales Forecast',  icon: TrendingUp },
];

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); toast.success('Copied!'); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-background border border-border hover:border-primary/30 text-text-secondary hover:text-primary transition-all"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

// ── SUGGESTION CARDS ──────────────────────────────────────────────
const SUGGESTION_GROUPS = [
  {
    category: 'Pipeline',
    color: 'blue',
    prompts: [
      "What's my total pipeline value?",
      "Which deals are at risk of stalling?",
      "Show deals closing this month",
      "What's my average deal cycle time?",
    ],
  },
  {
    category: 'Leads',
    color: 'violet',
    prompts: [
      "Show my top 5 highest-scoring leads",
      "Which leads haven't been contacted yet?",
      "How many new leads this week?",
      "Show leads from referral sources",
    ],
  },
  {
    category: 'Revenue',
    color: 'green',
    prompts: [
      "What's my projected revenue for next month?",
      "Compare win rate across pipeline stages",
      "Which customers are at risk of churn?",
      "What's my average deal value?",
    ],
  },
  {
    category: 'Activities',
    color: 'amber',
    prompts: [
      "Show overdue activities",
      "What follow-ups are due today?",
      "Summarise last week's team activity",
      "Which leads need immediate attention?",
    ],
  },
];

const CAT_COLORS = {
  blue:   { pill: 'bg-blue-50 text-blue-700 border-blue-100',   card: 'hover:border-blue-200 hover:bg-blue-50/30'   },
  violet: { pill: 'bg-violet-50 text-violet-700 border-violet-100', card: 'hover:border-violet-200 hover:bg-violet-50/30' },
  green:  { pill: 'bg-green-50 text-green-700 border-green-100',  card: 'hover:border-green-200 hover:bg-green-50/30'  },
  amber:  { pill: 'bg-amber-50 text-amber-700 border-amber-100',  card: 'hover:border-amber-200 hover:bg-amber-50/30'  },
};

const BADGE_CLASSES = {
  green:   'bg-success/10 text-success border-success/30',
  success: 'bg-success/10 text-success border-success/30',
  blue:    'bg-primary/10 text-primary border-primary/30',
  info:    'bg-primary/10 text-primary border-primary/30',
  amber:   'bg-warning/10 text-warning border-warning/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  red:     'bg-danger/10 text-danger border-danger/30',
  danger:  'bg-danger/10 text-danger border-danger/30',
  purple:  'bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/30',
  gray:    'bg-border/50 text-text-secondary border-border',
};

// {{color:label}} status pills are carried through standard markdown as
// [label](badge:color) links so remark-gfm parses them natively — no custom
// parser needed — and the `a` renderer below turns them back into pills.
const preprocessBadges = (text = '') =>
  text.replace(/\{\{(\w+):([^}]+)\}\}/g, (_, color, label) => `[${label}](badge:${color.toLowerCase()})`);

function Markdown({ text, isUser = false }) {
  const baseTextClass = isUser ? 'text-white' : 'text-text-primary';
  return (
    <div className={`markdown-body text-sm leading-relaxed ${baseTextClass}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            if (href?.startsWith('badge:')) {
              const cls = BADGE_CLASSES[href.slice(6)] || BADGE_CLASSES.gray;
              return <span className={`inline-flex items-center px-2 py-0.5 mx-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}>{children}</span>;
            }
            return <a href={href} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 ${isUser ? 'text-white' : 'text-primary'}`}>{children}</a>;
          },
          h1: ({ children }) => <p className={`text-[15px] font-bold mt-2 mb-1 first:mt-0 ${baseTextClass}`}>{children}</p>,
          h2: ({ children }) => <p className={`text-sm font-bold mt-2 mb-1 first:mt-0 ${baseTextClass}`}>{children}</p>,
          h3: ({ children }) => <p className={`text-sm font-semibold mt-1.5 mb-0.5 first:mt-0 ${baseTextClass}`}>{children}</p>,
          p:  ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className={isUser ? 'text-white' : 'text-text-primary font-semibold'}>{children}</strong>,
          ul: ({ children }) => <ul className="space-y-1 my-1.5 pl-1">{children}</ul>,
          ol: ({ children }) => <ol className="space-y-1 my-1.5 pl-1 list-none counter-reset-item">{children}</ol>,
          li: ({ children, ordered, index }) => (
            <li className="flex gap-2 items-start">
              {ordered
                ? <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${isUser ? 'bg-white/25 text-white' : 'bg-primary/15 text-primary'}`}>{index + 1}</span>
                : <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${isUser ? 'bg-white/60' : 'bg-primary'}`} />}
              <span className="flex-1">{children}</span>
            </li>
          ),
          hr: () => <hr className="border-border my-2" />,
          table: ({ children }) => (
            <div className="overflow-x-auto my-1.5 rounded-lg border border-border scrollbar-hide">
              <table className="w-full text-xs border-collapse">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-background">{children}</thead>,
          th: ({ children }) => <th className="text-left px-3 py-2 font-semibold text-text-primary whitespace-nowrap border-b border-border">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 text-text-secondary align-top">{children}</td>,
          tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
          code({ inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            if (inline) {
              return <code className={`px-1.5 py-0.5 rounded text-[12px] font-mono ${isUser ? 'bg-white/15 text-white' : 'bg-background border border-border text-text-primary'}`} {...props}>{children}</code>;
            }
            return (
              <div className="my-1.5 rounded-lg overflow-hidden border border-border">
                {match && (
                  <div className="px-3 py-1 bg-background text-[11px] font-semibold text-text-secondary uppercase tracking-wide border-b border-border">{match[1]}</div>
                )}
                <SyntaxHighlighter language={match?.[1] || 'text'} style={oneLight} customStyle={{ margin: 0, fontSize: 12.5, padding: '10px 12px' }}>
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </div>
            );
          },
        }}
      >
        {preprocessBadges(text || '')}
      </ReactMarkdown>
    </div>
  );
}

function AssistantTab() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your SalesVerse assistant with real-time access to your CRM data.\n\nAsk me anything — or pick a suggestion below to get started.",
    time: new Date(),
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setShowSuggestions(false);
    const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
    setMessages(m => [...m, { role: 'user', content: q, time: new Date() }]);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/assistant', { question: q, conversationHistory: history });
      setMessages(m => [...m, { role: 'assistant', content: data.data.answer, time: new Date() }]);
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: "Sorry, I couldn't fetch that data right now. Please try again.", time: new Date() }]);
    } finally { setLoading(false); }
  };

  // Insert suggestion text into input — do NOT send automatically
  const insertSuggestion = (text) => {
    setInput(text);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-[min(72vh,660px)] min-h-[440px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                <Bot size={13} className="text-primary" />
              </div>
            )}
            <div className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-2.5 ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-sm' : 'bg-background border border-border rounded-tl-sm'}`}>
              <div className="space-y-0.5">
                {msg.role === 'assistant' ? <Markdown text={msg.content} /> : <p className="text-sm text-white">{msg.content}</p>}
              </div>
              <p className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-white/50' : 'text-text-secondary/40'}`}>
                {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0 mt-0.5">
                <User size={12} className="text-white" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Bot size={13} className="text-primary" />
            </div>
            <div className="bg-background border border-border rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center h-4">
                {[0,1,2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions drawer — collapsible */}
      {showSuggestions && (
        <div className="border-t border-border bg-background/50">
          <div className="flex items-center justify-between px-4 pt-2.5 pb-1">
            <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">Suggested questions</p>
            <button onClick={() => setShowSuggestions(false)} className="text-[11px] text-text-secondary hover:text-text-primary transition-colors">Hide</button>
          </div>
          <div className="overflow-x-auto scrollbar-hide pb-3 px-3">
            <div className="flex gap-3 min-w-max">
              {SUGGESTION_GROUPS.map(group => {
                const cls = CAT_COLORS[group.color];
                return (
                  <div key={group.category} className="flex flex-col gap-1.5 min-w-[170px]">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border w-fit ${cls.pill}`}>{group.category}</span>
                    {group.prompts.map(p => (
                      <button key={p} onClick={() => insertSuggestion(p)} disabled={loading}
                        className={`text-left text-[12px] text-text-secondary px-3 py-2 rounded-lg border border-border bg-surface transition-all disabled:opacity-40 ${cls.card}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Input bar */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask anything about your CRM data…"
              className="input w-full pr-10"
              disabled={loading}
            />
            {!showSuggestions && (
              <button onClick={() => setShowSuggestions(true)} title="Show suggestions"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary transition-colors p-1">
                <Sparkles size={14} />
              </button>
            )}
          </div>
          <button onClick={() => send()} disabled={loading || !input.trim()} className="btn-primary px-3 shrink-0 h-[38px]">
            <Send size={15} />
          </button>
        </div>
        <p className="text-[11px] text-text-secondary/50 mt-1.5 px-1">
          Click a suggestion to fill the input, then edit if needed before sending
        </p>
      </div>
    </div>
  );
}

// ── EMAIL ──────────────────────────────────────────────────────────
function EmailTab() {
  const [form, setForm] = useState({ type: 'follow_up', recipientName: '', recipientCompany: '', context: '', senderName: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const generate = async () => {
    if (!form.recipientName.trim()) { toast.error('Recipient name is required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-email', form);
      setResult(data.data);
      toast.success('Email generated!');
    } catch { toast.error('Failed to generate email'); }
    finally { setLoading(false); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="space-y-4">
        <div>
          <label className="label">Email Type</label>
          <select value={form.type} onChange={e => set('type', e.target.value)} className="input">
            <option value="follow_up">Follow-Up</option>
            <option value="introduction">Introduction / Cold Outreach</option>
            <option value="proposal">Proposal Summary</option>
            <option value="reengagement">Re-engagement</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Recipient Name *</label>
            <input value={form.recipientName} onChange={e => set('recipientName', e.target.value)} className="input" placeholder="Arjun Mehta" />
          </div>
          <div>
            <label className="label">Company</label>
            <input value={form.recipientCompany} onChange={e => set('recipientCompany', e.target.value)} className="input" placeholder="Reliance Industries" />
          </div>
        </div>
        <div>
          <label className="label">Context / Key Points</label>
          <textarea value={form.context} onChange={e => set('context', e.target.value)} rows={4} className="input resize-none"
            placeholder="Met at Mumbai Tech Expo, showed HR software demo..." />
        </div>
        <div>
          <label className="label">Your Name</label>
          <input value={form.senderName} onChange={e => set('senderName', e.target.value)} className="input" placeholder="Your Name" />
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary w-full">
          <Sparkles size={16} /> {loading ? 'Generating...' : 'Generate Email'}
        </button>
      </div>
      <div>
        {result ? (
          <div className="card p-4 space-y-3 h-full overflow-y-auto">
            <div className="flex items-center justify-between">
              <p className="font-display font-semibold text-text-primary text-sm">Generated Email</p>
              <CopyBtn text={`Subject: ${result.subject}\n\n${result.body}`} />
            </div>
            <div className="p-3 bg-background rounded-[var(--radius)] border border-border">
              <p className="text-xs text-text-secondary mb-1">Subject</p>
              <p className="font-medium text-text-primary text-sm">{result.subject}</p>
            </div>
            <div className="p-3 bg-background rounded-[var(--radius)] border border-border">
              <p className="text-xs text-text-secondary mb-2">Body</p>
              <pre className="text-sm text-text-primary whitespace-pre-wrap font-sans leading-relaxed">{result.body}</pre>
            </div>
            {result.note && <p className="text-xs text-text-secondary/60 italic">{result.note}</p>}
          </div>
        ) : (
          <div className="card p-6 h-full flex flex-col items-center justify-center text-center gap-3 border-dashed">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Mail size={24} className="text-primary" />
            </div>
            <p className="font-medium text-text-primary">Your email appears here</p>
            <p className="text-text-secondary text-sm">Fill in the form and click Generate</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── MEETING ────────────────────────────────────────────────────────
function MeetingTab() {
  const [form, setForm] = useState({ transcript: '', duration: '', participants: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const summarize = async () => {
    if (!form.transcript.trim()) { toast.error('Please paste your meeting notes'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/summarize-meeting', form);
      setResult(data.data);
      toast.success('Summary generated!');
    } catch { toast.error('Failed to summarize'); }
    finally { setLoading(false); }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Duration (mins)</label>
            <input type="number" value={form.duration} onChange={e => set('duration', e.target.value)} className="input" placeholder="45" />
          </div>
          <div>
            <label className="label">Participants</label>
            <input value={form.participants} onChange={e => set('participants', e.target.value)} className="input" placeholder="Sohel, Priya" />
          </div>
        </div>
        <div>
          <label className="label">Notes / Transcript *</label>
          <textarea value={form.transcript} onChange={e => set('transcript', e.target.value)} rows={12} className="input resize-none"
            placeholder="Paste your rough notes here — AI will structure them..." />
        </div>
        <button onClick={summarize} disabled={loading} className="btn-primary w-full">
          <Sparkles size={16} /> {loading ? 'Summarizing...' : 'Generate Summary'}
        </button>
      </div>
      <div>
        {result ? (
          <div className="card p-4 space-y-4 overflow-y-auto" style={{ maxHeight: '520px' }}>
            <div className="flex items-center justify-between">
              <p className="font-display font-semibold text-text-primary text-sm">Meeting Summary</p>
              <CopyBtn text={`${result.summary}\n\nKey Points:\n${(result.keyPoints||[]).join('\n')}\n\nAction Items:\n${(result.actionItems||[]).map(a=>`• ${a.task} — ${a.owner} (${a.due})`).join('\n')}`} />
            </div>
            <div className="p-3 bg-primary/5 border border-primary/15 rounded-[var(--radius)]">
              <p className="text-xs font-semibold text-primary mb-1">SUMMARY</p>
              <p className="text-sm text-text-primary">{result.summary}</p>
              <p className="text-xs text-text-secondary mt-1">Sentiment: {result.sentiment}</p>
            </div>
            {result.keyPoints?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">KEY POINTS</p>
                <ul className="space-y-1.5">
                  {result.keyPoints.map((p, i) => (
                    <li key={i} className="text-sm text-text-primary flex gap-2">
                      <span className="text-primary shrink-0">•</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.actionItems?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">ACTION ITEMS</p>
                <div className="space-y-2">
                  {result.actionItems.map((a, i) => (
                    <div key={i} className="flex gap-2.5 p-2.5 bg-background rounded-[var(--radius)] border border-border">
                      <div className="w-5 h-5 rounded bg-primary/10 text-primary text-xs flex items-center justify-center shrink-0 font-bold mt-0.5">{i+1}</div>
                      <div>
                        <p className="text-sm text-text-primary">{a.task}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{a.owner} · Due: {a.due}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result.aiInsights?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">AI INSIGHTS</p>
                <ul className="space-y-1.5">
                  {result.aiInsights.map((ins, i) => (
                    <li key={i} className="text-xs text-text-primary bg-warning/5 border border-warning/15 rounded-[var(--radius)] px-3 py-2">{ins}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="card p-6 h-full flex flex-col items-center justify-center text-center gap-3 border-dashed">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <FileText size={24} className="text-primary" />
            </div>
            <p className="font-medium text-text-primary">Summary appears here</p>
            <p className="text-text-secondary text-sm">Paste your notes and click Generate</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── FORECAST ───────────────────────────────────────────────────────
function ForecastTab() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const fmt = (n) => {
    if (!n) return '₹0';
    if (n >= 10000000) return `₹${(n/10000000).toFixed(1)}Cr`;
    if (n >= 100000)   return `₹${(n/100000).toFixed(1)}L`;
    return `₹${(n/1000).toFixed(0)}K`;
  };

  const generate = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/ai/sales-forecast');
      setResult(data.data);
      toast.success('Forecast generated!');
    } catch { toast.error('Failed to generate forecast'); }
    finally { setLoading(false); }
  };

  if (!result && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/8 flex items-center justify-center">
          <TrendingUp size={32} className="text-primary" />
        </div>
        <div>
          <p className="font-display font-semibold text-text-primary text-lg">AI Sales Forecast</p>
          <p className="text-text-secondary text-sm mt-1 max-w-xs">6-month revenue projection based on your live pipeline data.</p>
        </div>
        <button onClick={generate} className="btn-primary">
          <Sparkles size={15} /> Generate Forecast
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Analyzing pipeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-text-secondary text-sm">AI-powered 6-month revenue projection.</p>
        <button onClick={generate} disabled={loading} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Pipeline',    value: fmt(result.totalPipeline),    sub: `${result.openDeals} deals` },
          { label: 'Weighted Value',    value: fmt(result.weightedPipeline), sub: 'By probability' },
          { label: 'Next 30d Confidence', value: `${result.months[0]?.confidence || 0}%`, sub: 'AI confidence' },
        ].map(k => (
          <div key={k.label} className="card p-4 text-center">
            <p className="font-metric text-2xl font-bold text-primary">{k.value}</p>
            <p className="text-sm font-medium text-text-primary mt-1">{k.label}</p>
            <p className="text-xs text-text-secondary">{k.sub}</p>
          </div>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-background">
              {['Month','Projected','Conservative','Optimistic','Confidence','Deals'].map(h => (
                <th key={h} className="table-header whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.months.map((m, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-background transition-colors">
                <td className="table-cell font-medium whitespace-nowrap">{m.month}</td>
                <td className="table-cell font-semibold text-primary">{fmt(m.projected)}</td>
                <td className="table-cell text-text-secondary">{fmt(m.conservative)}</td>
                <td className="table-cell text-success">{fmt(m.optimistic)}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-border rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${m.confidence}%` }} />
                    </div>
                    <span className="text-xs text-text-secondary">{m.confidence}%</span>
                  </div>
                </td>
                <td className="table-cell text-text-secondary">{m.deals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result.recommendation && (
        <div className="p-4 bg-primary/5 border border-primary/15 rounded-[var(--radius)]">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium text-primary text-sm">AI Recommendation</p>
            {result.generatedBy === 'rule-based' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-border/50 text-text-secondary">rule-based fallback</span>
            )}
          </div>
          <p className="text-text-primary text-sm">{result.recommendation}</p>
        </div>
      )}
    </div>
  );
}

// ── MAIN ───────────────────────────────────────────────────────────
export default function AIPage() {
  const [activeTab, setActiveTab] = useState('assistant');

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Bot size={20} className="text-primary" />
        </div>
        <div>
          <h2 className="font-display font-bold text-text-primary text-xl">AI Suite</h2>
          <p className="text-text-secondary text-sm">Intelligent tools powered by your CRM data</p>
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="flex border-b border-border overflow-x-auto scrollbar-hide">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-4 sm:px-5 py-3.5 text-sm font-medium transition-all shrink-0 border-b-2 ${activeTab === key ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-background'}`}>
              <Icon size={15} />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          ))}
        </div>
        <div className="p-4 sm:p-5">
          {activeTab === 'assistant' && <AssistantTab />}
          {activeTab === 'email'     && <EmailTab />}
          {activeTab === 'meeting'   && <MeetingTab />}
          {activeTab === 'forecast'  && <ForecastTab />}
        </div>
      </div>
    </div>
  );
}
