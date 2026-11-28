import 'dotenv/config';
import mongoose from 'mongoose';
import Organization from '../src/models/Organization.js';
import User from '../src/models/User.js';
import Lead from '../src/models/Lead.js';
import Customer from '../src/models/Customer.js';
import Deal from '../src/models/Deal.js';
import Activity from '../src/models/Activity.js';

const MONGO_URI = process.env.MONGODB_URI;

/* ══════════════════════════════════════════════════════════════════
   REALISTIC INDIAN B2B SALES DATA
══════════════════════════════════════════════════════════════════ */

const INDUSTRIES = [
  'Information Technology', 'BFSI', 'Healthcare & Pharma', 'E-commerce & Retail',
  'Manufacturing', 'Education & EdTech', 'Real Estate & PropTech', 'Telecom',
  'FMCG', 'Logistics & Supply Chain', 'Fintech', 'SaaS & Cloud',
];

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'unqualified', 'converted'];
const CUSTOMER_STATUSES = ['active', 'inactive', 'vip'];
const DEAL_STAGES = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
const SOURCES = ['website', 'referral', 'social_media', 'email_campaign', 'cold_call', 'trade_show', 'other'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const ACTIVITY_TYPES = ['call', 'meeting', 'email', 'note', 'follow_up', 'task'];

/* ── 50 Real Indian companies across sectors ── */
const COMPANIES = [
  // IT & SaaS
  { name: 'Tata Consultancy Services',      industry: 'Information Technology',   size: '1000+', city: 'Mumbai'    },
  { name: 'Infosys Limited',                industry: 'Information Technology',   size: '1000+', city: 'Bengaluru' },
  { name: 'Wipro Technologies',             industry: 'Information Technology',   size: '1000+', city: 'Bengaluru' },
  { name: 'HCL Technologies',              industry: 'Information Technology',   size: '1000+', city: 'Noida'     },
  { name: 'Tech Mahindra',                 industry: 'Information Technology',   size: '1000+', city: 'Pune'      },
  { name: 'Mphasis Ltd',                   industry: 'SaaS & Cloud',             size: '501-1000', city: 'Bengaluru'},
  { name: 'Persistent Systems',            industry: 'SaaS & Cloud',             size: '501-1000', city: 'Pune'    },
  { name: 'Hexaware Technologies',         industry: 'Information Technology',   size: '501-1000', city: 'Mumbai'  },
  { name: 'Freshworks Inc',               industry: 'SaaS & Cloud',             size: '201-500', city: 'Chennai'  },
  { name: 'Zoho Corporation',             industry: 'SaaS & Cloud',             size: '1000+', city: 'Chennai'    },
  // BFSI
  { name: 'HDFC Bank',                    industry: 'BFSI',                     size: '1000+', city: 'Mumbai'    },
  { name: 'ICICI Bank',                   industry: 'BFSI',                     size: '1000+', city: 'Mumbai'    },
  { name: 'Bajaj Finance',                industry: 'Fintech',                  size: '1000+', city: 'Pune'      },
  { name: 'Razorpay',                     industry: 'Fintech',                  size: '501-1000', city: 'Bengaluru'},
  { name: 'PhonePe',                      industry: 'Fintech',                  size: '1000+', city: 'Bengaluru' },
  { name: 'Zerodha',                      industry: 'Fintech',                  size: '201-500', city: 'Bengaluru'},
  { name: 'CRED',                         industry: 'Fintech',                  size: '201-500', city: 'Bengaluru'},
  // E-commerce & Retail
  { name: 'Flipkart Internet Pvt Ltd',    industry: 'E-commerce & Retail',      size: '1000+', city: 'Bengaluru' },
  { name: 'Nykaa Fashion',               industry: 'E-commerce & Retail',      size: '501-1000', city: 'Mumbai'  },
  { name: 'Meesho Inc',                  industry: 'E-commerce & Retail',      size: '501-1000', city: 'Bengaluru'},
  { name: 'BigBasket',                   industry: 'E-commerce & Retail',      size: '1000+', city: 'Bengaluru'  },
  { name: 'Urban Company',              industry: 'E-commerce & Retail',      size: '201-500', city: 'Gurugram'  },
  // Healthcare
  { name: 'Apollo Hospitals',            industry: 'Healthcare & Pharma',      size: '1000+', city: 'Hyderabad' },
  { name: 'Fortis Healthcare',           industry: 'Healthcare & Pharma',      size: '1000+', city: 'Gurugram'  },
  { name: 'Practo Technologies',         industry: 'Healthcare & Pharma',      size: '201-500', city: 'Bengaluru'},
  // Education
  { name: 'BYJU\'S',                     industry: 'Education & EdTech',       size: '1000+', city: 'Bengaluru' },
  { name: 'Unacademy',                   industry: 'Education & EdTech',       size: '501-1000', city: 'Bengaluru'},
  { name: 'upGrad Education',            industry: 'Education & EdTech',       size: '501-1000', city: 'Mumbai'  },
  // Logistics
  { name: 'Delhivery Ltd',              industry: 'Logistics & Supply Chain',  size: '1000+', city: 'Gurugram'  },
  { name: 'Ecom Express',               industry: 'Logistics & Supply Chain',  size: '1000+', city: 'New Delhi' },
  // Manufacturing
  { name: 'Larsen & Toubro',            industry: 'Manufacturing',            size: '1000+', city: 'Mumbai'    },
  { name: 'Mahindra & Mahindra',        industry: 'Manufacturing',            size: '1000+', city: 'Mumbai'    },
  { name: 'Godrej Industries',          industry: 'Manufacturing',            size: '1000+', city: 'Mumbai'    },
  // Telecom
  { name: 'Bharti Airtel',             industry: 'Telecom',                  size: '1000+', city: 'New Delhi' },
  { name: 'Jio Platforms',             industry: 'Telecom',                  size: '1000+', city: 'Mumbai'    },
  // Others
  { name: 'OYO Rooms',                 industry: 'Real Estate & PropTech',   size: '1000+', city: 'Gurugram'  },
  { name: 'Ola Electric',              industry: 'Manufacturing',            size: '501-1000', city: 'Bengaluru'},
  { name: 'Swiggy',                    industry: 'E-commerce & Retail',      size: '1000+', city: 'Bengaluru' },
  { name: 'Zomato',                    industry: 'E-commerce & Retail',      size: '1000+', city: 'Gurugram'  },
  { name: 'Dream11',                   industry: 'SaaS & Cloud',             size: '201-500', city: 'Mumbai'  },
  { name: 'InMobi',                    industry: 'SaaS & Cloud',             size: '201-500', city: 'Bengaluru'},
  { name: 'MakeMyTrip',               industry: 'E-commerce & Retail',      size: '501-1000', city: 'Gurugram'},
  { name: 'PolicyBazaar',             industry: 'Fintech',                  size: '1000+', city: 'Gurugram'  },
  { name: 'Lenskart',                 industry: 'E-commerce & Retail',      size: '501-1000', city: 'New Delhi'},
  { name: 'Ather Energy',             industry: 'Manufacturing',            size: '201-500', city: 'Bengaluru'},
  { name: 'Groww',                    industry: 'Fintech',                  size: '201-500', city: 'Bengaluru'},
  { name: 'Dunzo',                    industry: 'Logistics & Supply Chain',  size: '201-500', city: 'Bengaluru'},
  { name: 'ShareChat',               industry: 'SaaS & Cloud',             size: '201-500', city: 'Bengaluru'},
  { name: 'Cars24',                   industry: 'E-commerce & Retail',      size: '501-1000', city: 'Gurugram'},
  { name: 'Vedantu Innovations',      industry: 'Education & EdTech',       size: '201-500', city: 'Bengaluru'},
];

/* ── Names ── */
const FIRST_NAMES = [
  'Rahul', 'Priya', 'Arjun', 'Kavya', 'Vikram', 'Ananya', 'Rohit', 'Sneha',
  'Aditya', 'Pooja', 'Karan', 'Neha', 'Manish', 'Divya', 'Sanjay', 'Ritu',
  'Nikhil', 'Anjali', 'Gaurav', 'Shweta', 'Suresh', 'Meera', 'Deepak', 'Nisha',
  'Varun', 'Sonali', 'Rajesh', 'Preeti', 'Amit', 'Rekha', 'Vivek', 'Pallavi',
  'Kunal', 'Shreya', 'Akash', 'Riya', 'Pranav', 'Swati', 'Harsh', 'Komal',
  'Siddharth', 'Tanvi', 'Mohit', 'Sonal', 'Yash', 'Pratiksha', 'Ishaan', 'Nidhi',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Singh', 'Patel', 'Kumar', 'Gupta', 'Mehta', 'Joshi',
  'Nair', 'Iyer', 'Reddy', 'Rao', 'Malhotra', 'Chopra', 'Kapoor', 'Bose',
  'Ghosh', 'Das', 'Banerjee', 'Mishra', 'Tiwari', 'Pandey', 'Sahu', 'Pillai',
  'Menon', 'Krishnan', 'Desai', 'Shah', 'Trivedi', 'Bhatt', 'Chaudhary', 'Saxena',
];

const TITLES = [
  'Chief Technology Officer', 'Vice President - Sales', 'Director of Operations',
  'Head of Digital Transformation', 'Chief Financial Officer', 'CEO',
  'AVP Technology', 'Senior VP - Business Development', 'DGM - IT Procurement',
  'General Manager - Strategy', 'Chief Digital Officer', 'Head of IT Infrastructure',
  'VP - Engineering', 'Managing Director', 'Director - Product Management',
  'Head of Partnerships', 'Business Unit Head', 'Sr. Director - Enterprise Sales',
];

/* ── Deal titles ── */
const DEAL_TITLES = [
  'Enterprise SaaS License — {company}',
  'Annual CRM Platform Subscription — {company}',
  'Digital Transformation Suite — {company}',
  'Cloud Migration & DevOps Package — {company}',
  'AI Analytics Platform — {company}',
  'ERP Implementation Project — {company}',
  'Cybersecurity & Compliance Suite — {company}',
  'HR Tech Transformation — {company}',
  'Data Warehouse & BI Solution — {company}',
  'Customer Experience Platform — {company}',
  'Marketing Automation Suite — {company}',
  'Fintech Integration API — {company}',
];

/* ── Activity templates ── */
const ACTIVITY_TEMPLATES = {
  call: [
    'Discovery call — understanding IT roadmap and vendor evaluation process',
    'Technical deep-dive call on platform architecture and integration capabilities',
    'Follow-up call after product demo — addressing commercial concerns',
    'Executive alignment call with CTO and VP Sales',
    'Closing call — final negotiations on commercial terms',
    'Quarterly business review call with account leadership',
  ],
  meeting: [
    'On-site product demo at {city} office — attended by IT and procurement team',
    'PoC kickoff meeting — defining success criteria and 30-day milestones',
    'Stakeholder alignment workshop — mapping SalesVerse to current processes',
    'Proposal walkthrough session with finance and legal teams',
    'Executive sponsor meeting — securing final sign-off',
    'Partnership exploration meeting — identifying joint GTM opportunities',
  ],
  email: [
    'Sent personalised outreach referencing recent Series B funding',
    'Shared competitive analysis report and ROI calculator',
    'Sent customised proposal with India-specific pricing and SLA terms',
    'Followed up on PoC results — highlighting 34% efficiency gain',
    'Sent contract draft with redlined terms for legal review',
    'Sent case study — how similar company achieved 2× pipeline growth',
  ],
  note: [
    'Champion confirmed: {title} has internal budget approval. Decision timeline: Q2.',
    'Competitor involved: Salesforce and HubSpot also in consideration. We have price advantage.',
    'CTO raised concerns about data residency — confirmed AWS Mumbai region compliance.',
    'Legal team reviewing DPA and DPDP compliance clauses. Expected back in 5 days.',
    'Strong internal champion. Procurement approval is last step before signing.',
    'Impressive org: 500+ sales reps across India. High potential for expansion revenue.',
  ],
  follow_up: [
    'Send revised proposal with updated pricing after discount approval',
    'Schedule technical demo for dev team — they want API documentation',
    'Follow up on reference customer call request',
    'Check in after holiday break — decision expected first week of month',
    'Send onboarding timeline and implementation plan',
    'Reconnect after competitor evaluation period ends',
  ],
  task: [
    'Prepare customised ROI analysis for {company} (₹ values)',
    'Get security questionnaire completed by engineering team',
    'Coordinate reference call between our customer and their IT head',
    'Update CRM with full org chart from LinkedIn research',
    'Prepare implementation timeline and resource plan for proposal',
    'Schedule legal review of MSA with our contracts team',
  ],
};

/* ── Helpers ── */
const rand      = arr => arr[Math.floor(Math.random() * arr.length)];
const randNum   = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randDate  = daysAgo => new Date(Date.now() - randNum(0, daysAgo) * 86_400_000);
const futureDate= days => new Date(Date.now() + randNum(1, days) * 86_400_000);
const slug      = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14);
const indianMobile = () => `+91 ${randNum(70000, 99999)} ${randNum(10000, 99999)}`;

const fillTemplate = (tmpl, vars) =>
  tmpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] || k);

/* ════════════════════════════════════════════════════════════════════
   MAIN SEED FUNCTION
════════════════════════════════════════════════════════════════════ */
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('\n✅  Connected to MongoDB\n');

  /* ── Clean previous demo data ── */
  const existing = await Organization.findOne({ name: 'TechCorp India Solutions' });
  if (existing) {
    const id = existing._id;
    await Promise.all([
      User.deleteMany({ organizationId: id }),
      Lead.deleteMany({ organizationId: id }),
      Customer.deleteMany({ organizationId: id }),
      Deal.deleteMany({ organizationId: id }),
      Activity.deleteMany({ organizationId: id }),
      Organization.deleteOne({ _id: id }),
    ]);
    console.log('🗑️   Cleared previous demo data');
  }

  /* ── Organisation ── */
  const org = await Organization.create({
    name: 'TechCorp India Solutions',
    email: 'admin@techcorp.in',
    phone: '+91 22 4823 9100',
    website: 'https://techcorp.in',
    industry: 'Information Technology',
    size: '201-500',
    address: 'Bandra Kurla Complex, Mumbai, Maharashtra 400051',
    subscription: { plan: 'professional', status: 'active' },
    settings: { timezone: 'Asia/Kolkata', currency: 'INR', dateFormat: 'DD/MM/YYYY' },
  });
  console.log(`🏢  Created org: ${org.name}`);

  /* ── Users (5 across all roles) ── */
  const userData = [
    { firstName: 'Priya',   lastName: 'Sharma',  email: 'priya.sharma@techcorp.in',   role: 'org_admin',       title: 'CEO & Co-Founder',         phone: '+91 98200 11234' },
    { firstName: 'Arjun',   lastName: 'Mehta',   email: 'arjun.mehta@techcorp.in',    role: 'sales_manager',   title: 'National Sales Manager',   phone: '+91 98200 22345' },
    { firstName: 'Kavya',   lastName: 'Nair',    email: 'kavya.nair@techcorp.in',     role: 'sales_executive', title: 'Senior Sales Executive',   phone: '+91 98200 33456' },
    { firstName: 'Rohit',   lastName: 'Verma',   email: 'rohit.verma@techcorp.in',    role: 'sales_executive', title: 'Sales Executive',          phone: '+91 98200 44567' },
    { firstName: 'Anjali',  lastName: 'Kapoor',  email: 'anjali.kapoor@techcorp.in',  role: 'viewer',          title: 'Customer Success Manager', phone: '+91 98200 55678' },
  ];
  const users = await Promise.all(
    userData.map(u => User.create({ ...u, organizationId: org._id, password: 'Demo@1234!', isEmailVerified: true }))
  );
  const [admin, manager, sales1, sales2] = users;
  const salesReps = [sales1, sales2];
  console.log(`👥  Created ${users.length} users`);

  /* ── 60 Leads with realistic variety ── */
  const leadCompanies = COMPANIES.slice(0, 40);
  const leadsData = leadCompanies.flatMap((company, ci) => {
    const count = ci < 10 ? 2 : 1; // top companies get 2 leads each
    return Array.from({ length: count }, (_, li) => {
      const fn    = rand(FIRST_NAMES);
      const ln    = rand(LAST_NAMES);
      const rep   = rand(salesReps);
      const status = rand(LEAD_STATUSES);
      const score  = randNum(18, 97);
      const value  = randNum(150000, 8500000);

      return {
        organizationId: org._id,
        createdBy:  rep._id,
        assignedTo: rep._id,
        firstName:  fn,
        lastName:   ln,
        email:      `${fn.toLowerCase()}.${ln.toLowerCase()}${li}@${slug(company.name)}.in`,
        phone:      indianMobile(),
        company:    company.name,
        title:      rand(TITLES),
        industry:   company.industry,
        companySize:company.size,
        city:       company.city,
        source:     rand(SOURCES),
        status,
        priority:   score > 75 ? 'urgent' : score > 55 ? 'high' : score > 35 ? 'medium' : 'low',
        estimatedValue: value,
        aiScore:    score,
        notes:      `${fn} is evaluating CRM solutions for their ${company.industry} team. Connected via ${rand(['LinkedIn outreach', 'referral from existing client', 'BangaloreTech Summit', 'inbound web enquiry', 'cold email campaign', 'industry event in Mumbai'])}. Key pain point: ${rand(['manual lead tracking', 'poor pipeline visibility', 'lack of AI-powered insights', 'disconnected sales tools', 'slow reporting process'])}.`,
        lastContactedAt: status !== 'new' ? randDate(21) : null,
        createdAt: randDate(90),
      };
    });
  });

  const leads = await Lead.insertMany(leadsData);
  console.log(`📋  Created ${leads.length} leads`);

  /* ── 35 Customers ── */
  const customerCompanies = COMPANIES.slice(0, 35);
  const customersData = customerCompanies.map((company, i) => {
    const fn  = rand(FIRST_NAMES);
    const ln  = rand(LAST_NAMES);
    const rep = rand(salesReps);
    const totalSpend = randNum(500000, 25000000);
    return {
      organizationId: org._id,
      createdBy:  rep._id,
      assignedTo: rep._id,
      firstName:  fn,
      lastName:   ln,
      email:      `${fn.toLowerCase()}.${ln.toLowerCase()}@${slug(company.name)}.in`,
      phone:      indianMobile(),
      company:    company.name,
      title:      rand(TITLES),
      industry:   company.industry,
      companySize:company.size,
      city:       company.city,
      status:     i < 5 ? 'vip' : rand(CUSTOMER_STATUSES),
      totalSpend,
      annualRevenue: randNum(50000000, 5000000000),
      notes:      `Long-term customer since ${randNum(2020, 2023)}. Contract renewal due ${['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)]} 2025. ${rand(['Potential upsell to Enterprise plan.', 'Exploring AI add-on module.', 'Referred 2 new prospects to us.', 'Very high NPS score — strong advocate.', 'Expanding team — seat count may increase.'])}`,
      lastInteractionAt: randDate(14),
      createdAt: randDate(365),
    };
  });
  const customers = await Customer.insertMany(customersData);
  console.log(`👤  Created ${customers.length} customers`);

  /* ── 30 Deals with realistic pipeline distribution ── */
  const STAGE_PROBABILITY = {
    prospecting: 10, qualification: 25, proposal: 45,
    negotiation: 70, closed_won: 100, closed_lost: 0,
  };
  const STAGE_DISTRIBUTION = [
    'prospecting','prospecting','prospecting',
    'qualification','qualification','qualification',
    'proposal','proposal','proposal','proposal',
    'negotiation','negotiation','negotiation',
    'closed_won','closed_won','closed_won','closed_won','closed_won','closed_won',
    'closed_lost','closed_lost','closed_lost',
    'proposal','negotiation','qualification',
    'closed_won','closed_won','proposal','negotiation','prospecting',
  ];

  const dealsData = STAGE_DISTRIBUTION.map((stage, i) => {
    const customer = customers[i % customers.length];
    const rep      = rand(salesReps);
    const value    = stage === 'closed_won'
      ? randNum(800000, 15000000)
      : stage === 'closed_lost'
      ? randNum(200000, 5000000)
      : randNum(500000, 20000000);

    const titleTemplate = rand(DEAL_TITLES);
    const title = fillTemplate(titleTemplate, { company: customer.company });

    return {
      organizationId: org._id,
      customerId:     customer._id,
      createdBy:      rep._id,
      assignedTo:     rep._id,
      title,
      description:    `Strategic deal with ${customer.company} for ${customer.industry} sector. ${rand(['High priority — competitor evaluation underway.', 'Strong internal champion identified at Director level.', 'Procurement approval is the final step.', 'Legal review of DPA in progress.', 'PoC successfully completed — moving to commercial stage.', 'Executive sponsor engaged — CEO buy-in confirmed.'])}`,
      value,
      probability:    STAGE_PROBABILITY[stage],
      stage,
      currency:       'INR',
      expectedCloseDate: ['closed_won','closed_lost'].includes(stage)
        ? randDate(120)
        : futureDate(90),
      actualCloseDate: ['closed_won','closed_lost'].includes(stage) ? randDate(60) : null,
      stageHistory: [
        { stage: 'prospecting', changedAt: randDate(90), changedBy: rep._id },
        ...(stage !== 'prospecting' ? [{ stage, changedAt: randDate(30), changedBy: rep._id }] : []),
      ],
      createdAt: randDate(120),
    };
  });
  const deals = await Deal.insertMany(dealsData);
  console.log(`💼  Created ${deals.length} deals`);

  /* ── 120 Activities (realistic mix) ── */
  const activitiesData = Array.from({ length: 120 }, (_, i) => {
    const type      = rand(ACTIVITY_TYPES);
    const useCustomer = i > 60;
    const rep       = rand(salesReps);
    const isCompleted = Math.random() > 0.3;
    const daysBack  = randNum(1, 60);

    const relatedEntity = useCustomer
      ? { entityType: 'Customer', entityId: customers[i % customers.length]._id }
      : { entityType: 'Lead',     entityId: leads[i % leads.length]._id };

    const company = useCustomer
      ? customers[i % customers.length].company
      : leads[i % leads.length].company;
    const city = useCustomer
      ? (customers[i % customers.length].city || 'Mumbai')
      : (leads[i % leads.length].city || 'Bengaluru');
    const title = rand(ACTIVITY_TEMPLATES[type]);
    const titleFilled = fillTemplate(title, { company, city, title: rand(TITLES) });

    return {
      organizationId: org._id,
      createdBy:  rep._id,
      assignedTo: rep._id,
      type,
      status: isCompleted ? 'completed' : rand(['planned', 'planned', 'planned']),
      title:  titleFilled,
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} with ${company} team regarding SalesVerse platform evaluation and commercial fitment.`,
      relatedTo: relatedEntity,
      duration:  type === 'call'    ? randNum(15, 45)
               : type === 'meeting' ? randNum(60, 180)
               : null,
      dueDate:   !isCompleted ? futureDate(21) : null,
      completedAt: isCompleted ? new Date(Date.now() - daysBack * 86_400_000) : null,
      outcome: isCompleted ? rand([
        'Very positive — stakeholder is keen to proceed to PoC.',
        'Sent proposal after discussion. Awaiting internal approval.',
        'Competitor still in evaluation. We have advantage on pricing.',
        'Decision pushed to next quarter due to internal restructuring.',
        'Strong interest — scheduling demo for entire IT team.',
        'Reference customer call arranged for next week.',
        'Contract sent for legal review — 5-day turnaround expected.',
        'PoC approved — implementation starting next sprint.',
      ]) : null,
      createdAt: randDate(60),
    };
  });
  await Activity.insertMany(activitiesData);
  console.log(`📅  Created 120 activities`);

  /* ── Summary ── */
  const won  = deals.filter(d => d.stage === 'closed_won');
  const wonRevenue = won.reduce((s, d) => s + d.value, 0);
  const activePipeline = deals.filter(d => !['closed_won','closed_lost'].includes(d.stage));
  const pipelineValue  = activePipeline.reduce((s, d) => s + d.value, 0);

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║           SalesVerse — Demo Seed Complete ✅                ║
╠══════════════════════════════════════════════════════════════╣
║  Organisation : TechCorp India Solutions                     ║
║  Timezone     : Asia/Kolkata · Currency: INR                 ║
╠══════════════════════════════════════════════════════════════╣
║  DEMO CREDENTIALS (password: Demo@1234! for all)             ║
║                                                              ║
║  👑 Admin   : priya.sharma@techcorp.in                       ║
║  📊 Manager : arjun.mehta@techcorp.in                        ║
║  💼 Sales   : kavya.nair@techcorp.in                         ║
║  💼 Sales   : rohit.verma@techcorp.in                        ║
╠══════════════════════════════════════════════════════════════╣
║  DATA SUMMARY                                                ║
║  Leads     : ${String(leads.length).padEnd(4)} (from 40 real Indian companies)  ║
║  Customers : ${String(customers.length).padEnd(4)} (mix of VIP, active, inactive)       ║
║  Deals     : ${String(deals.length).padEnd(4)} (full pipeline distribution)      ║
║  Activities: 120  (calls, meetings, emails, tasks)           ║
║                                                              ║
║  Won Revenue    : ₹${String((wonRevenue/100000).toFixed(1)+'L').padEnd(10)} (${won.length} closed deals)           ║
║  Active Pipeline: ₹${String((pipelineValue/100000).toFixed(1)+'L').padEnd(10)} (${activePipeline.length} open deals)            ║
╚══════════════════════════════════════════════════════════════╝
`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('\n❌  Seed failed:', err.message);
  process.exit(1);
});
