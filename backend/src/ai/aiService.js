import Lead from '../models/Lead.js';
import Customer from '../models/Customer.js';
import Deal from '../models/Deal.js';
import Activity from '../models/Activity.js';

// ── AI client (optional) ──────────────────────────────────────────────
// Configured for DeepSeek's OpenAI-compatible API. To use a different
// provider instead, just change AI_BASE_URL + AI_MODEL — the code speaks
// standard OpenAI-compatible chat completions either way.
//
// NOTE: DeepSeek's older model names `deepseek-chat` / `deepseek-reasoner`
// are being deprecated 2026-07-24. deepseek-v4-flash (non-thinking, fast —
// what's used below) and deepseek-v4-pro (thinking/reasoning mode) are the
// current model IDs. If a tutorial or old code references `deepseek-chat`,
// it still works until the deprecation date via a compatibility mapping,
// but don't build new setups around it.
const AI_BASE_URL = process.env.AI_BASE_URL || 'https://api.deepseek.com';
const AI_MODEL    = process.env.AI_MODEL    || 'deepseek-v4-flash';
const AI_API_KEY  = process.env.AI_API_KEY  || process.env.OPENAI_API_KEY; // fallback for existing setups

// The fallback template path is reached for two very different reasons —
// no key configured at all, vs. a key that's configured but the last call
// failed (bad key, no balance, provider outage, model renamed, etc). These
// need different messages or the note actively misleads someone who has
// already set a key up correctly.
const fallbackNote = (feature) => AI_API_KEY
  ? `AI provider unavailable right now — showing a template instead. Check your AI_API_KEY is valid and has balance with your provider, then try again for ${feature}.`
  : `Add AI_API_KEY to .env for ${feature}`;

let openaiClient = null;
const getOpenAI = async () => {
  if (!AI_API_KEY) return null;
  if (openaiClient) return openaiClient;
  try {
    const { default: OpenAI } = await import('openai');
    openaiClient = new OpenAI({ apiKey: AI_API_KEY, baseURL: AI_BASE_URL });
    return openaiClient;
  } catch { return null; }
};

const callOpenAI = async (systemPrompt, userPromptOrMessages, maxTokens = 800) => {
  const client = await getOpenAI();
  if (!client) return null;
  try {
    const history = Array.isArray(userPromptOrMessages) ? userPromptOrMessages : [{ role: 'user', content: userPromptOrMessages }];
    const res = await client.chat.completions.create({
      model: AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history,
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    });
    return res.choices[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.warn('[AI] provider error:', err.message);
    return null;
  }
};

// ── Lead Scoring (real signals, not random) ──────────────────────────
const SIZE_SCORES   = { '1-10':35, '11-50':55, '51-200':75, '201-500':85, '501-1000':92, '1000+':98 };
const STATUS_SCORES  = { new:30, contacted:55, qualified:80, converted:98, unqualified:15, lost:10 };
const SOURCE_SCORES  = { referral:90, website:72, trade_show:68, email_campaign:58, social_media:52, cold_call:38, other:45 };
const PRIORITY_BOOST = { urgent:15, high:8, medium:0, low:-8 };

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));

function scoreCompanyFit(lead) {
  let score = SIZE_SCORES[lead.companySize] ?? 50;
  const title = (lead.title || '').toLowerCase();
  if (/\b(ceo|founder|owner|president)\b/.test(title))            score += 15;
  else if (/\b(cto|cfo|coo|chief|vp|vice president)\b/.test(title)) score += 12;
  else if (/\b(director|head of)\b/.test(title))                  score += 8;
  else if (/\b(manager|lead)\b/.test(title))                      score += 4;
  if (lead.industry) score += 3;
  return clamp(score);
}

function scoreEngagement(lead) {
  let score = STATUS_SCORES[lead.status] ?? 30;
  if (lead.lastContactedAt) {
    const daysSince = (Date.now() - new Date(lead.lastContactedAt).getTime()) / 86400000;
    if (daysSince <= 3)       score += 10;
    else if (daysSince <= 14) score += 4;
    else if (daysSince > 60)  score -= 8;
  } else {
    score -= 5; // never contacted
  }
  return clamp(score);
}

function scoreSourceQuality(lead) {
  return clamp(SOURCE_SCORES[lead.source] ?? 45);
}

function scoreDealPotential(lead) {
  const value = lead.estimatedValue || 0;
  let score = value > 0 ? 30 + Math.log10(value + 1) * 14 : 35;
  score += PRIORITY_BOOST[lead.priority] ?? 0;
  return clamp(score);
}

/**
 * Computes a deterministic 0-100 lead score from real CRM signals.
 * Weights: company fit 30%, engagement 25%, source quality 20%, deal potential 25%.
 */
export function calculateLeadScore(lead) {
  const companyFit    = scoreCompanyFit(lead);
  const engagement     = scoreEngagement(lead);
  const sourceQuality = scoreSourceQuality(lead);
  const dealPotential = scoreDealPotential(lead);
  const total = clamp(companyFit * 0.30 + engagement * 0.25 + sourceQuality * 0.20 + dealPotential * 0.25);
  return { total, breakdown: { companyFit, engagement, sourceQuality, dealPotential } };
}

/** Optional: ask the model for a one-line qualitative read to pair with the numeric score. */
export async function explainLeadScore(lead, scoreResult) {
  const systemPrompt = `You are a B2B sales analyst. Given a lead's data and its computed AI score breakdown, write ONE concise sentence (max 25 words) explaining the score and the single most useful next action. No preamble, no markdown.`;
  const userPrompt = `Lead: ${lead.firstName} ${lead.lastName}, ${lead.title || 'no title'} at ${lead.company || 'unknown company'} (${lead.companySize || 'unknown size'}). Status: ${lead.status}. Source: ${lead.source}. Score: ${scoreResult.total}/100 — company fit ${scoreResult.breakdown.companyFit}, engagement ${scoreResult.breakdown.engagement}, source quality ${scoreResult.breakdown.sourceQuality}, deal potential ${scoreResult.breakdown.dealPotential}.`;
  const reply = await callOpenAI(systemPrompt, userPrompt, 80);
  return reply || null;
}


export const generateEmail = async ({ type, recipientName, recipientCompany, context, senderName }) => {
  const typeMap = {
    follow_up:    'Follow-Up',
    introduction: 'Introduction / Cold Outreach',
    proposal:     'Proposal Summary',
    reengagement: 'Re-engagement',
  };

  const systemPrompt = `You are an expert B2B sales copywriter. Write professional, concise, personalized sales emails that convert. 
Always output ONLY valid JSON in this exact format (no markdown, no extra text):
{"subject": "...", "body": "..."}
The body should use \\n for line breaks. Keep it under 200 words. Be conversational, not pushy.`;

  const userPrompt = `Write a ${typeMap[type] || 'Follow-Up'} email.
Recipient: ${recipientName}${recipientCompany ? ` at ${recipientCompany}` : ''}
Context: ${context || 'General sales outreach'}
Sender: ${senderName || 'Sales Representative'}
Email type: ${typeMap[type] || 'Follow-Up'}`;

  // Try OpenAI first
  const aiResponse = await callOpenAI(systemPrompt, userPrompt, 600);
  if (aiResponse) {
    try {
      const parsed = JSON.parse(aiResponse);
      if (parsed.subject && parsed.body) {
        return { ...parsed, type, generatedBy: 'openai', note: `Generated by ${AI_MODEL}` };
      }
    } catch {}
  }

  // Fallback: smart template engine
  const templates = {
    follow_up: {
      subject: `Following Up — ${recipientCompany || 'Our Conversation'}`,
      body: `Hi ${recipientName},\n\nI hope you're having a great week!\n\nI wanted to follow up on our recent conversation${context ? ` regarding ${context}` : ''}. I understand these decisions take time, and I completely respect that.\n\nTo help move things forward, I'd be happy to:\n\n• Schedule a quick 15-minute call to answer any questions\n• Send a detailed proposal tailored to your needs\n• Share relevant case studies from similar companies\n\nWould any of these be helpful?\n\nLooking forward to hearing from you.\n\nBest regards,\n${senderName || 'Your Name'}`,
    },
    introduction: {
      subject: `Introducing SalesVerse — ${recipientCompany ? `A Better Way for ${recipientCompany}` : 'Transform Your Sales Process'}`,
      body: `Hi ${recipientName},\n\nI hope this message finds you well. My name is ${senderName || 'Your Name'}, and I'm reaching out because${context ? ` ${context}` : ` I believe we can help ${recipientCompany || 'your team'} close more deals`}.\n\nWe've helped companies like yours:\n\n• Increase lead conversion by 35% using AI-powered scoring\n• Save 5+ hours per week with automated email generation\n• Get accurate 6-month revenue forecasts\n\nI'd love to show you a quick 20-minute demo — no commitment required.\n\nAre you available this week for a brief call?\n\nWarm regards,\n${senderName || 'Your Name'}`,
    },
    proposal: {
      subject: `Proposal for ${recipientCompany || recipientName} — SalesVerse`,
      body: `Hi ${recipientName},\n\nThank you for your time and interest. As discussed${context ? ` regarding ${context},` : ','} I'm pleased to share our tailored proposal for ${recipientCompany || 'your organization'}.\n\n📋 SCOPE\n• Full CRM implementation and configuration\n• Data migration from existing systems\n• Team training and onboarding\n• 90-day dedicated support\n\nI'm confident this solution will deliver measurable ROI within your first quarter. I'll follow up in 2 business days.\n\nBest regards,\n${senderName || 'Your Name'}`,
    },
    reengagement: {
      subject: `${recipientName}, it's been a while — let's reconnect`,
      body: `Hi ${recipientName},\n\nIt's been a while since we last connected, and I wanted to reach out to see how things are going at ${recipientCompany || 'your company'}.\n\n${context ? `I recall we were discussing ${context}.` : "A lot has changed since we last spoke."}\n\nSince then, we've launched:\n\n• AI-powered lead scoring (saves 3+ hours/week)\n• Real-time revenue forecasting\n• One-click professional email generation\n\nWould you be open to a quick 15-minute catch-up?\n\n${senderName || 'Your Name'}`,
    },
  };

  const template = templates[type] || templates['introduction'];
  return { ...template, type, generatedBy: 'template', note: fallbackNote('AI-generated emails') };
};

// ── Meeting Summarizer ───────────────────────────────────────────────
export const summarizeMeeting = async ({ transcript, duration, participants }) => {
  const participantList = participants ? participants.split(',').map(p => p.trim()) : ['Team'];

  const systemPrompt = `You are an expert sales meeting analyst. Analyze meeting transcripts and output ONLY valid JSON:
{
  "summary": "2-3 sentence executive summary",
  "sentiment": "Very Positive|Positive|Neutral|Mixed|Negative",
  "keyPoints": ["point1", "point2", "point3"],
  "actionItems": [{"task": "...", "owner": "...", "due": "..."}],
  "aiInsights": ["insight1", "insight2"]
}`;

  const userPrompt = `Analyze this ${duration || 'N/A'}-minute meeting with participants: ${participantList.join(', ')}

TRANSCRIPT:
${transcript}`;

  const aiResponse = await callOpenAI(systemPrompt, userPrompt, 800);
  if (aiResponse) {
    try {
      const clean = aiResponse.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      if (parsed.summary) {
        return { ...parsed, wordCount: transcript?.split(' ').length || 0, participants: participantList, generatedBy: 'openai' };
      }
    } catch {}
  }

  // Fallback: keyword-based analysis
  const keywords = {
    budget:    /budget|cost|price|₹|rupee|\$|pricing|afford/i.test(transcript),
    timeline:  /timeline|deadline|schedule|week|month|quarter|date|when/i.test(transcript),
    competitor:/competitor|alternative|comparison|vs\.|versus|other.*option/i.test(transcript),
    decision:  /decision|approve|sign|contract|agree|proceed|move forward/i.test(transcript),
    concern:   /concern|issue|problem|challenge|worry|risk|hesitant/i.test(transcript),
    integration:/integrat|api|connect|sync|import|export|migration/i.test(transcript),
  };

  const insights = [];
  if (keywords.budget)      insights.push('Budget or pricing discussed — ensure proposal aligns with their numbers');
  if (keywords.competitor)  insights.push('Competitor comparison mentioned — send differentiation document');
  if (keywords.timeline)    insights.push('Timeline discussed — confirm key dates in follow-up email');
  if (keywords.decision)    insights.push('Strong decision signals detected — high probability of closing');
  if (keywords.concern)     insights.push('Concerns raised — address them explicitly in your follow-up');
  if (keywords.integration) insights.push('Integration requirements mentioned — loop in technical team');
  if (!insights.length) insights.push('Standard follow-up recommended');

  return {
    summary: `A ${duration || 'productive'}-minute meeting with ${participantList.join(', ')} covering ${transcript?.split(' ').length > 100 ? 'multiple key topics including product evaluation, requirements, and next steps' : 'initial discovery and alignment'}. The discussion showed ${keywords.decision ? 'strong buying signals' : 'positive engagement'}.`,
    sentiment: keywords.decision ? 'Very Positive' : keywords.concern ? 'Mixed' : 'Positive',
    keyPoints: [
      `Duration: ${duration || 'N/A'} minutes with ${participantList.length} participant(s)`,
      keywords.budget ? 'Budget alignment discussed' : 'Budget to be confirmed',
      keywords.integration ? 'Technical integration requirements identified' : 'No major technical blockers',
      keywords.competitor ? 'Competitive evaluation in progress' : 'No competitor comparison raised',
    ],
    actionItems: [
      { task: 'Send meeting recap email', owner: participantList[0], due: '24 hours' },
      { task: keywords.budget ? 'Prepare formal proposal with pricing' : 'Schedule technical deep-dive', owner: participantList[0], due: '3 days' },
      { task: 'Share case studies and ROI documentation', owner: participantList[0], due: '2 days' },
      { task: 'Schedule follow-up call with decision makers', owner: participantList[0], due: '1 week' },
    ],
    aiInsights: insights,
    wordCount: transcript?.split(' ').length || 0,
    participants: participantList,
    generatedBy: 'template',
    note: fallbackNote('AI-powered analysis'),
  };
};

// ── Sales Forecast ───────────────────────────────────────────────────
export const getSalesForecast = async (organizationId) => {
  const deals = await Deal.find({
    organizationId,
    isDeleted: false,
    stage: { $nin: ['closed_won', 'closed_lost'] },
  }).lean();

  const stageWeights = { prospecting: 0.10, qualification: 0.25, proposal: 0.50, negotiation: 0.75 };
  const weightedPipeline = deals.reduce((s, d) => s + (d.value || 0) * (stageWeights[d.stage] || 0.1), 0);

  const months = [];
  for (let i = 1; i <= 6; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() + i);
    const monthDeals = deals.filter(d => {
      if (!d.expectedCloseDate) return false;
      const c = new Date(d.expectedCloseDate);
      return c.getMonth() === date.getMonth() && c.getFullYear() === date.getFullYear();
    });
    const base = monthDeals.reduce((s, d) => s + (d.value || 0) * (stageWeights[d.stage] || 0.1), 0);
    const growth = 1 + i * 0.04;
    months.push({
      month: date.toLocaleString('default', { month: 'short', year: '2-digit' }),
      projected:    Math.round(base * growth),
      conservative: Math.round(base * growth * 0.65),
      optimistic:   Math.round(base * growth * 1.45),
      confidence:   Math.max(35, Math.min(88, 85 - i * 8)),
      deals:        monthDeals.length,
    });
  }

  const topDeals = [...deals]
    .sort((a, b) => (b.value * (stageWeights[b.stage] || 0)) - (a.value * (stageWeights[a.stage] || 0)))
    .slice(0, 5)
    .map(d => ({ title: d.title, value: d.value, stage: d.stage, probability: Math.round((stageWeights[d.stage] || 0.1) * 100) }));

  const totalPipeline = deals.reduce((s, d) => s + (d.value || 0), 0);
  const fallbackRecommendation = deals.length === 0
    ? 'Add deals to your pipeline to enable AI forecasting.'
    : weightedPipeline > 1000000
      ? 'Strong pipeline. Focus on negotiation-stage deals for quick wins this quarter.'
      : 'Build pipeline momentum. Target 3 new qualified prospects this week.';

  let recommendation = fallbackRecommendation;
  const client = await getOpenAI();
  if (client && deals.length > 0) {
    const systemPrompt = `You are a B2B sales forecasting analyst. Given a computed 6-month weighted-pipeline projection, write a 2-3 sentence recommendation: call out the single biggest risk or opportunity in the numbers, and one concrete action to take this week. Be specific — reference actual figures given. No preamble, no markdown, plain prose only, max 60 words.`;
    const userPrompt = `Total open pipeline: ₹${totalPipeline.toLocaleString()}\nWeighted pipeline: ₹${Math.round(weightedPipeline).toLocaleString()}\nOpen deals: ${deals.length}\nTop 5 deals by weighted value: ${topDealsForPrompt(deals, stageWeights)}\n6-month monthly projection: ${months.map(m => `${m.month}: ₹${m.projected.toLocaleString()} (${m.confidence}% confidence, ${m.deals} deals)`).join('; ')}`;
    const aiText = await callOpenAI(systemPrompt, userPrompt, 150);
    if (aiText) recommendation = aiText;
  }

  return {
    totalPipeline,
    weightedPipeline: Math.round(weightedPipeline),
    openDeals:        deals.length,
    months,
    topDeals,
    recommendation,
    generatedBy: recommendation === fallbackRecommendation ? 'rule-based' : 'openai',
  };
};

function topDealsForPrompt(deals, stageWeights) {
  return [...deals]
    .sort((a, b) => (b.value * (stageWeights[b.stage] || 0)) - (a.value * (stageWeights[a.stage] || 0)))
    .slice(0, 5)
    .map(d => `${d.title} (₹${(d.value || 0).toLocaleString()}, ${d.stage})`)
    .join(', ') || 'none';
}

// ── CRM Assistant ────────────────────────────────────────────────────
export const askAssistant = async ({ question, organizationId, conversationHistory = [] }) => {
  const q = (question || '').toLowerCase();

  // Fetch relevant data based on question
  const needsLeads    = /lead|prospect|contact|source|score|hot|warm/i.test(q);
  const needsDeals    = /deal|pipeline|revenue|forecast|stage|close|win|lost|value/i.test(q);
  const needsCustomer = /customer|client|account|churn|active|inactive|at.risk/i.test(q);
  const needsActivity = /activit|call|email|meeting|task|follow.?up|today|overdue/i.test(q);

  const [leads, deals, customers, activities] = await Promise.all([
    needsLeads    ? Lead.find({ organizationId, isDeleted: false }).sort({ aiScore: -1 }).limit(10).lean() : Promise.resolve([]),
    needsDeals    ? Deal.find({ organizationId, isDeleted: false }).sort({ value: -1 }).lean() : Promise.resolve([]),
    needsCustomer ? Customer.find({ organizationId, isDeleted: false }).lean() : Promise.resolve([]),
    needsActivity ? Activity.find({ organizationId, isDeleted: false }).sort({ createdAt: -1 }).limit(20).lean() : Promise.resolve([]),
  ]);

  // Try OpenAI with live context + recent conversation memory
  const client = await getOpenAI();
  if (client) {
    const today = new Date().toISOString().slice(0, 10);
    const context = [
      leads.length     && `LEADS (top 10 by AI score):\n${leads.slice(0,10).map(l => `- ${l.firstName} ${l.lastName} (${l.company||'N/A'}) — Score: ${l.aiScore||0}, Status: ${l.status}, Source: ${l.source||'unknown'}, Last contacted: ${l.lastContactedAt ? new Date(l.lastContactedAt).toISOString().slice(0,10) : 'never'}, Added: ${l.createdAt ? new Date(l.createdAt).toISOString().slice(0,10) : 'unknown'}`).join('\n')}`,
      deals.length     && `DEALS:\n${deals.map(d => `- ${d.title}: ₹${(d.value||0).toLocaleString()} (${d.stage}), Created: ${d.createdAt ? new Date(d.createdAt).toISOString().slice(0,10) : '?'}, Updated: ${d.updatedAt ? new Date(d.updatedAt).toISOString().slice(0,10) : '?'}, Expected close: ${d.expectedCloseDate ? new Date(d.expectedCloseDate).toISOString().slice(0,10) : 'not set'}`).join('\n')}`,
      customers.length && `CUSTOMERS: ${customers.length} total. Active: ${customers.filter(c=>c.lifecycleStage==='active').length}, At risk: ${customers.filter(c=>c.lifecycleStage==='at_risk').length}, Churned: ${customers.filter(c=>c.lifecycleStage==='churned').length}`,
      activities.length && `RECENT ACTIVITIES (newest first):\n${activities.slice(0,10).map(a => `- ${a.type}: ${a.title} (${a.status}), Due: ${a.dueDate ? new Date(a.dueDate).toISOString().slice(0,10) : 'not set'}`).join('\n')}`,
      `TODAY'S DATE: ${today}`,
    ].filter(Boolean).join('\n\n');

    const systemPrompt = `You are SalesVerse, a helpful CRM assistant with access to live sales data for a B2B sales team in India. Answer questions about leads, deals, customers, and activities precisely and concisely, using ONLY the provided data — never invent numbers that aren't in the data. If the data needed to fully answer isn't present, say so plainly instead of guessing. You can calculate averages, counts, and date differences yourself from the raw records provided.

Formatting rules (the client renders full GitHub-flavored markdown, including tables, headings, bold/italic, ordered/unordered lists, and fenced code blocks with syntax highlighting):
- Use **bold** for key metrics and names, not whole sentences.
- Use ## or ### headings to break up longer answers into scannable sections.
- For any comparative or multi-row data, output a real markdown table (header row + "|---|---|" separator row) instead of describing it in prose.
- Use fenced code blocks with a language tag (e.g. \`\`\`sql) for any code, queries, or config snippets.
- For short status/priority callouts, wrap them as {{color:label}} — e.g. {{green:Hot Lead}}, {{amber:Needs Follow-up}}, {{red:At Risk}}, {{blue:New}}. Valid colors: green, blue, amber, red, purple, gray. Use sparingly.
- Use "- " bullets for short lists of 3+ items, or "1. " for sequential/ranked items.
- Keep answers under 250 words unless asked for more detail. Remember the conversation so far and answer follow-ups in context.`;

    const history = conversationHistory.slice(-8).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
    const userPrompt = `CRM DATA:\n${context || 'No data available yet'}\n\nQUESTION: ${question}`;

    const aiResponse = await callOpenAI(systemPrompt, [...history, { role: 'user', content: userPrompt }], 600);
    if (aiResponse) {
      return { answer: aiResponse, data: null, generatedBy: 'openai' };
    }
  }

  // Fallback: rule-based responses
  if (/top.?lead|best.?lead|hot.?lead|highest.?score/i.test(q)) {
    if (!leads.length) return { answer: "No leads yet. Add your first lead from the Leads page!", data: null };
    const top = leads.slice(0, 5);
    return {
      answer: `**Top ${top.length} leads by AI score:**\n\n${top.map((l,i) => `**${i+1}. ${l.firstName} ${l.lastName}** (${l.company||'N/A'}) — Score: ${l.aiScore||0}/100 · ${l.status}`).join('\n')}\n\n💡 Focus on the top 2-3 this week for maximum impact.`,
      data: { type: 'leads', items: top },
    };
  }

  if (/inactive.*customer|customer.*inactive|churn|customer.*at.?risk|at.?risk.*customer|at.?risk.*account|account.*at.?risk/i.test(q)) {
    const atRisk  = customers.filter(c => c.lifecycleStage === 'at_risk');
    const churned = customers.filter(c => c.lifecycleStage === 'churned');
    return {
      answer: `**Customer Health:**\n\n🔴 At risk: **${atRisk.length}**\n⛔ Churned: **${churned.length}**\n🟢 Active: **${customers.filter(c=>c.lifecycleStage==='active').length}**\n\n${atRisk.length ? `⚠️ At-risk: ${atRisk.slice(0,3).map(c=>`${c.firstName} ${c.lastName}`).join(', ')}\n\n💡 Schedule check-in calls immediately.` : '✅ No at-risk customers.'}`,
      data: { type: 'customers' },
    };
  }

  if (/today|overdue|follow.?up|due/i.test(q)) {
    const now     = new Date(); now.setHours(0,0,0,0);
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate()+1);
    const overdue  = activities.filter(a => a.dueDate && new Date(a.dueDate) < now && a.status !== 'completed');
    const dueToday = activities.filter(a => a.dueDate && new Date(a.dueDate) >= now && new Date(a.dueDate) < tomorrow);
    return {
      answer: `**Activity Snapshot:**\n\n${overdue.length ? `🔴 Overdue: **${overdue.length}** — ${overdue.slice(0,2).map(a=>a.title).join(', ')}\n` : '✅ No overdue items\n'}${dueToday.length ? `📅 Due today: **${dueToday.length}** — ${dueToday.map(a=>a.title).join(', ')}` : '📅 Nothing due today'}`,
      data: { type: 'activities', overdue: overdue.length, dueToday: dueToday.length },
    };
  }

  if (/win.?rate|conversion|close.?rate/i.test(q) && /stage/i.test(q) === false) {
    const allDeals = await Deal.find({ organizationId, isDeleted: false }).lean();
    const won  = allDeals.filter(d => d.stage === 'closed_won').length;
    const lost = allDeals.filter(d => d.stage === 'closed_lost').length;
    const rate = (won+lost) > 0 ? Math.round((won/(won+lost))*100) : 0;
    return {
      answer: `**Win Rate: ${rate}%**\n\n✅ Closed won: ${won} deals\n❌ Closed lost: ${lost} deals\n\n${rate >= 50 ? '🚀 Excellent — above industry average (20-30%)!' : rate >= 30 ? '📈 Good — focus on qualification to push higher.' : '💡 Below average — review your proposal process.'}`,
      data: { type: 'winRate', rate, won, lost },
    };
  }

  if (/win.?rate.*stage|stage.*win.?rate|win.?rate.*across|compare.*stage/i.test(q)) {
    const allDeals = await Deal.find({ organizationId, isDeleted: false }).lean();
    const present = [...new Set(allDeals.map(d => d.stage))];
    const rows = present.map(s => {
      const inStage = allDeals.filter(d => d.stage === s);
      const value = inStage.reduce((sum,d) => sum + (d.value||0), 0);
      return `| ${s.replace(/_/g,' ')} | ${inStage.length} | ₹${value.toLocaleString()} |`;
    });
    return {
      answer: `**Pipeline by stage:**\n\n| Stage | Deals | Value |\n|---|---|---|\n${rows.join('\n')}\n\n💡 Stages with the most deals stuck are your best coaching opportunity.`,
      data: { type: 'stages' },
    };
  }

  if (/at.?risk.*stall|stall.*deal|stuck.*deal/i.test(q)) {
    const allDeals = await Deal.find({ organizationId, isDeleted: false, stage: { $nin: ['closed_won','closed_lost'] } }).lean();
    const now = Date.now();
    const stale = allDeals.filter(d => d.updatedAt && (now - new Date(d.updatedAt).getTime()) / 86400000 > 14);
    return {
      answer: stale.length
        ? `**${stale.length} deal${stale.length===1?'':'s'} at risk of stalling** (no update in 14+ days):\n\n${stale.slice(0,6).map(d => `- **${d.title}** — ₹${(d.value||0).toLocaleString()}, stuck in {{amber:${d.stage.replace(/_/g,' ')}}}`).join('\n')}\n\n💡 Reach out to these accounts this week before they go cold.`
        : `✅ No deals appear stalled — everything in your open pipeline has moved in the last 14 days.`,
      data: { type: 'stalled', count: stale.length },
    };
  }

  if (/closing.*month|close.*this month|due.*close/i.test(q)) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end   = new Date(now.getFullYear(), now.getMonth()+1, 1);
    const allDeals = await Deal.find({ organizationId, isDeleted: false, stage: { $nin: ['closed_won','closed_lost'] }, expectedCloseDate: { $gte: start, $lt: end } }).lean();
    const value = allDeals.reduce((s,d) => s + (d.value||0), 0);
    return {
      answer: allDeals.length
        ? `**${allDeals.length} deal${allDeals.length===1?'':'s'} closing this month** — worth **₹${value.toLocaleString()}**:\n\n${allDeals.slice(0,6).map(d => `- **${d.title}** — ₹${(d.value||0).toLocaleString()} · {{blue:${d.stage.replace(/_/g,' ')}}}`).join('\n')}`
        : `No deals currently have an expected close date this month. Update close dates on open deals to track this.`,
      data: { type: 'closingThisMonth', count: allDeals.length, value },
    };
  }

  if (/average.*deal.?cycle|deal.?cycle.*time|sales.?cycle/i.test(q)) {
    const won = await Deal.find({ organizationId, isDeleted: false, stage: 'closed_won' }).lean();
    const withDates = won.filter(d => d.createdAt && d.updatedAt);
    const avgDays = withDates.length
      ? Math.round(withDates.reduce((s,d) => s + (new Date(d.updatedAt) - new Date(d.createdAt)) / 86400000, 0) / withDates.length)
      : 0;
    return {
      answer: withDates.length
        ? `**Average deal cycle: ${avgDays} day${avgDays===1?'':'s'}** (from creation to close-won), based on ${withDates.length} closed deals.\n\n${avgDays > 45 ? '💡 That\'s on the longer side for SMB/mid-market — look at where deals spend the most time stuck.' : '🚀 That\'s a healthy cycle time for B2B sales.'}`
        : `Not enough closed-won deals with timestamps yet to calculate an average cycle time.`,
      data: { type: 'cycleTime', avgDays },
    };
  }

  if (/average.*deal.?value|deal.?value.*average/i.test(q)) {
    const allDeals = await Deal.find({ organizationId, isDeleted: false }).lean();
    const avg = allDeals.length ? Math.round(allDeals.reduce((s,d) => s + (d.value||0), 0) / allDeals.length) : 0;
    const won = allDeals.filter(d => d.stage === 'closed_won');
    const avgWon = won.length ? Math.round(won.reduce((s,d) => s + (d.value||0), 0) / won.length) : 0;
    return {
      answer: `**Average deal value: ₹${avg.toLocaleString()}** across ${allDeals.length} deals.\n\nAverage **closed-won** deal value: ₹${avgWon.toLocaleString()} (${won.length} deals).`,
      data: { type: 'avgDealValue', avg, avgWon },
    };
  }

  if (/uncontacted|haven.?t.*contact|not.*contact/i.test(q)) {
    const uncontacted = leads.length ? leads.filter(l => !l.lastContactedAt) :
      await Lead.find({ organizationId, isDeleted: false, lastContactedAt: null }).limit(10).lean();
    return {
      answer: uncontacted.length
        ? `**${uncontacted.length} lead${uncontacted.length===1?'':'s'} haven't been contacted yet:**\n\n${uncontacted.slice(0,6).map(l => `- **${l.firstName} ${l.lastName}** (${l.company||'N/A'}) — Score: ${l.aiScore||0}, {{amber:${l.status}}}`).join('\n')}\n\n💡 Reach out to the highest-scoring ones first.`
        : `✅ Every lead has been contacted at least once.`,
      data: { type: 'uncontacted', count: uncontacted.length },
    };
  }

  if (/new.*lead.*week|leads?.*this week/i.test(q)) {
    const weekAgo = new Date(Date.now() - 7*86400000);
    const recent = await Lead.find({ organizationId, isDeleted: false, createdAt: { $gte: weekAgo } }).lean();
    return {
      answer: `**${recent.length} new lead${recent.length===1?'':'s'} added this week.**\n\n${recent.length ? recent.slice(0,5).map(l => `- ${l.firstName} ${l.lastName} (${l.company||'N/A'})`).join('\n') : 'Add new leads from the Leads page to start tracking inbound volume.'}`,
      data: { type: 'newThisWeek', count: recent.length },
    };
  }

  if (/referral.*source|source.*referral|leads.*from.*source|source.*breakdown/i.test(q)) {
    const allLeads = await Lead.find({ organizationId, isDeleted: false }).lean();
    const bySource = {};
    allLeads.forEach(l => { bySource[l.source || 'other'] = (bySource[l.source || 'other'] || 0) + 1; });
    const rows = Object.entries(bySource).sort((a,b) => b[1]-a[1]).map(([s,c]) => `| ${s.replace(/_/g,' ')} | ${c} |`);
    return {
      answer: `**Leads by source:**\n\n| Source | Count |\n|---|---|\n${rows.join('\n')}\n\n💡 Referral and website leads typically convert highest — double down on what's working.`,
      data: { type: 'sourceBreakdown' },
    };
  }

  if (/summari[sz]e.*activit|team.*activit|last week.*activit/i.test(q)) {
    const weekAgo = new Date(Date.now() - 7*86400000);
    const recent = await Activity.find({ organizationId, isDeleted: false, createdAt: { $gte: weekAgo } }).lean();
    const byType = {};
    recent.forEach(a => { byType[a.type || 'other'] = (byType[a.type || 'other'] || 0) + 1; });
    const completed = recent.filter(a => a.status === 'completed').length;
    return {
      answer: `**Last 7 days: ${recent.length} activities logged**, ${completed} completed.\n\n${Object.entries(byType).map(([t,c]) => `- **${c}** ${t}${c===1?'':'s'}`).join('\n') || 'No activity logged this week — encourage the team to log calls and emails.'}`,
      data: { type: 'teamActivity', total: recent.length, completed },
    };
  }

  if (/need.*immediate.*attention|attention.*lead/i.test(q)) {
    const hot = leads.length ? leads.filter(l => l.aiScore >= 75 && !['converted','qualified'].includes(l.status)) :
      await Lead.find({ organizationId, isDeleted: false, aiScore: { $gte: 75 } }).limit(8).lean();
    return {
      answer: hot.length
        ? `**${hot.length} lead${hot.length===1?'':'s'} need immediate attention** (high score, not yet qualified):\n\n${hot.slice(0,6).map(l => `- **${l.firstName} ${l.lastName}** — Score ${l.aiScore} · {{red:${l.status}}}`).join('\n')}`
        : `✅ No urgent leads right now — your highest scorers are already qualified or converted.`,
      data: { type: 'urgentLeads', count: hot.length },
    };
  }

  if (/pipeline.?value|what.?s my pipeline|total pipeline|^pipeline$/i.test(q)) {
    if (!deals.length) return { answer: "Your pipeline is empty. Add deals from the Pipeline page.", data: null };
    const open = deals.filter(d => !['closed_won','closed_lost'].includes(d.stage));
    const won  = deals.filter(d => d.stage === 'closed_won');
    const pipeline = open.reduce((s,d) => s + (d.value||0), 0);
    const wonRev   = won.reduce((s,d)  => s + (d.value||0), 0);
    return {
      answer: `**Pipeline Summary:**\n\n📊 Open deals: **${open.length}** worth **₹${pipeline.toLocaleString()}**\n✅ Closed won: **${won.length}** · ₹${wonRev.toLocaleString()} revenue\n\n💡 Visit **AI Suite → Sales Forecast** for a 6-month projection.`,
      data: { type: 'deals', pipeline, wonRevenue: wonRev, openDeals: open.length },
    };
  }

  if (/projected revenue|revenue.*next month|forecast/i.test(q)) {
    const open = deals.filter(d => !['closed_won','closed_lost'].includes(d.stage));
    const stageProb = { prospecting: 0.10, qualification: 0.25, proposal: 0.50, negotiation: 0.75 };
    const weighted = open.reduce((s,d) => s + (d.value||0) * (stageProb[d.stage] ?? 0.2), 0);
    return {
      answer: `**Projected revenue (weighted by stage probability): ₹${Math.round(weighted).toLocaleString()}**\n\nBased on ${open.length} open deals weighted by how likely each stage is to close. For a full 6-month month-by-month breakdown, open **AI Suite → Sales Forecast**.`,
      data: { type: 'projectedRevenue', weighted },
    };
  }

  if (/help|what can you|capability/i.test(q)) {
    return {
      answer: `**I can help you with:**\n\n👥 **Leads** — "Show my top leads" · "Hot leads this week"\n💼 **Pipeline** — "What's my pipeline value?" · "Revenue forecast"\n🏢 **Customers** — "Inactive customers" · "At-risk accounts"\n📅 **Activities** — "Overdue tasks" · "What's due today?"\n📊 **Stats** — "Win rate" · "Conversion stats"\n\nJust ask in plain English!`,
      data: null,
    };
  }

  // Generic fallback
  const [totalLeads, totalDeals] = await Promise.all([
    Lead.countDocuments({ organizationId, isDeleted: false }),
    Deal.countDocuments({ organizationId, isDeleted: false }),
  ]);

  return {
    answer: `I understand you're asking: **"${question}"**\n\nYour current data:\n• **${totalLeads}** leads in system\n• **${totalDeals}** deals in pipeline\n\nTry asking:\n• "Show my top leads"\n• "What's my pipeline value?"\n• "Any overdue activities?"\n• "What's my win rate?"`,
    data: null,
  };
};
