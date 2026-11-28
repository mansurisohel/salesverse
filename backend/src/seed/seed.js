import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import Lead from '../models/Lead.js';
import Customer from '../models/Customer.js';
import Deal from '../models/Deal.js';
import Activity from '../models/Activity.js';
import Expense from '../models/Expense.js';
import { calculateLeadScore } from '../ai/aiService.js';
import dns from 'node:dns';

// Use Google's DNS servers for MongoDB Atlas SRV resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

// ── Data pools ──────────────────────────────────────────────────────
const industries = ['technology','finance','healthcare','retail','manufacturing','education','real_estate'];
const sources    = ['website','referral','social_media','email_campaign','cold_call','trade_show','other'];
const statuses   = ['new','contacted','qualified','unqualified'];
const dealStages = ['prospecting','qualification','proposal','negotiation','closed_won','closed_lost'];

const names = [
  ['Arjun','Mehta'],     ['Priya','Sharma'],    ['Rahul','Patel'],     ['Ananya','Singh'],
  ['Vikram','Nair'],     ['Deepa','Iyer'],      ['Suresh','Kumar'],    ['Kavya','Reddy'],
  ['Rohan','Gupta'],     ['Sneha','Joshi'],     ['Amit','Verma'],      ['Pooja','Agarwal'],
  ['Kiran','Shah'],      ['Neha','Desai'],      ['Rajesh','Mishra'],   ['Sunita','Pandey'],
  ['Aditya','Rao'],      ['Meera','Pillai'],    ['Sanjay','Chauhan'],  ['Divya','Malhotra'],
  ['Nitin','Bansal'],    ['Shruti','Kapoor'],   ['Vishal','Tiwari'],   ['Anjali','Saxena'],
  ['Manoj','Shukla'],    ['Ritu','Bose'],       ['Sachin','Jain'],     ['Lakshmi','Menon'],
  ['Gaurav','Srivastava'],['Swati','Chandra'],  ['Harish','Dubey'],    ['Nisha','Ghosh'],
  ['Pankaj','Das'],      ['Reshma','Kulkarni'], ['Vijay','Patil'],     ['Archana','More'],
  ['Siddharth','Naik'],  ['Smita','Pawar'],     ['Rakesh','Deshpande'],['Varsha','Sawant'],
  ['Kartik','Bhatt'],    ['Sonali','Wagh'],     ['Dhruv','Trivedi'],   ['Pallavi','Dube'],
  ['Chirag','Soni'],     ['Ruchita','Chavan'],  ['Yash','Gaikwad'],    ['Monika','Shirke'],
  ['Tejas','Patil'],     ['Karishma','Zore'],
];

const companies = [
  'Tata Consultancy Services','Infosys Limited','Wipro Technologies','HCL Technologies',
  'Tech Mahindra','Reliance Industries','HDFC Bank','ICICI Bank','Bajaj Finserv',
  'Larsen & Toubro','Mahindra & Mahindra','Bharti Airtel','Adani Enterprises',
  'Sun Pharmaceutical','Titan Company','Asian Paints','Maruti Suzuki','ITC Limited',
  'Hindustan Unilever','Nestle India','Zomato','Swiggy','Paytm','PhonePe',
  'Razorpay','Freshworks','Zoho Corporation','Byjus','Ola Electric','Nykaa',
];

const jobTitles = ['CEO','CTO','VP Sales','VP Marketing','Director of Engineering',
  'Head of IT','Product Manager','Sales Manager','Business Development Head','CFO'];

const activityData = {
  call:    ['Discovery call','Follow-up call','Pricing discussion','Technical review call',
            'Executive briefing','Demo walkthrough','Closing call','Renewal discussion'],
  email:   ['Sent product brochure','Follow-up email','Proposal sent',
            'Re-engagement email','Contract sent','Sent case studies','Welcome email'],
  meeting: ['Product demo','Executive meeting','Requirements gathering',
            'Stakeholder presentation','QBR meeting','On-site visit'],
  note:    ['Budget confirmed','Decision maker identified','Timeline discussed',
            'Competitor analysis noted','Updated contact info','Key objections noted'],
  task:    ['Prepare proposal','Follow up this week','Send case studies',
            'Schedule technical demo','Update CRM records','Prepare contract'],
};

const dealNames = [
  'Enterprise CRM Suite','Annual Support Contract','Digital Transformation Project',
  'Cloud Migration Deal','Analytics Platform License','Custom Integration Package',
  'Mobile App Development','Data Security Audit','ERP Implementation','Training Program',
  'Marketing Automation Suite','HR Software License','Inventory Management System',
  'Customer Portal Development','BI Dashboard Setup','API Access Package',
  'Managed Services Contract','Onboarding Package','Premium Support Plan',
  'White-label Solution','Consulting Retainer','DevOps Pipeline Setup',
  'IoT Platform License','AI Model Training','Cybersecurity Bundle',
];

const activityDescriptions = [
  'Discussed product requirements and pricing. Client very engaged.',
  'Client showed strong interest in enterprise features. Budget pre-approved.',
  'Budget approved, awaiting legal review. Strong buying signals observed.',
  'Competitor analysis shared — client leaning strongly toward our solution.',
  'Follow-up scheduled for next week. Decision expected by month end.',
  'Technical integration questions addressed. IT team satisfied with API docs.',
  'Stakeholders aligned on implementation timeline. Moving to proposal stage.',
  'Client requested additional references. Sent 3 case studies from same industry.',
  'Negotiation ongoing. Client pushing for 15% discount on annual plan.',
  'Proposal reviewed in meeting. Client needs internal approval. Very positive.',
];

// ── Monthly expense base amounts (INR) — EDIT THESE to test different
// profit/loss scenarios. These are per-month baseline figures; the seeder
// adds small random variance (±10%) so trends don't look perfectly flat.
const expenseBaseline = {
  salaries:    950000,   // biggest cost for most small teams
  marketing:   220000,
  software:    85000,    // SaaS tools, hosting, API costs
  office_rent: 120000,
  operations:  90000,    // admin, utilities, misc ops
  travel:      45000,
};

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function daysAgo(n) { return new Date(Date.now() - n * 86400000); }
function daysFromNow(n) { return new Date(Date.now() + n * 86400000); }
function phoneNumber() { return `+91 ${randInt(70,99)}${randInt(10000000,99999999)}`; }

// ── SEED ────────────────────────────────────────────────────────────
async function seed() {
  await connectDB();

  console.log('\n🌱 SalesVerse — Demo Data Seeder');
  console.log('══════════════════════════════════════');

  // ── 1. Clean existing demo data ───────────────────────────────────
  console.log('\n🧹 Clearing old demo data...');
  const existingOrg = await Organization.findOne({ name: 'Acme Demo Corp' });
  if (existingOrg) {
    await Promise.all([
      Lead.deleteMany({ organizationId: existingOrg._id }),
      Customer.deleteMany({ organizationId: existingOrg._id }),
      Deal.deleteMany({ organizationId: existingOrg._id }),
      Activity.deleteMany({ organizationId: existingOrg._id }),
      Expense.deleteMany({ organizationId: existingOrg._id }),
    ]);
    await Organization.deleteOne({ _id: existingOrg._id });
  }
  await User.deleteMany({ email: { $in: ['demo@salesverse.ai', 'manager@salesverse.ai', 'sales@salesverse.ai'] } });
  console.log('   ✅ Old data cleared');

  // ── 2. Create Organization ────────────────────────────────────────
  console.log('\n🏢 Creating organization...');
  const org = await Organization.create({
    name:     'Acme Demo Corp',
    email:    'admin@acmedemo.com',
    phone:    '+91 22 6612 3456',
    website:  'https://acmedemo.com',
    industry: 'technology',
    size:     '51-200',
    address:  { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    subscription: {
      plan:   'professional',
      status: 'active',
      trialEndsAt: daysFromNow(30),
    },
    settings: {
      timezone:   'Asia/Kolkata',
      currency:   'INR',
      dateFormat: 'DD/MM/YYYY',
      language:   'en',
    },
    isActive: true,
  });
  console.log(`   ✅ Organization: ${org.name} (${org._id})`);

  // ── 3. Create Demo Team (Admin, Manager, Sales Rep) ─────────────────
  console.log('\n👤 Creating demo team...');
  const demoUser = await User.create({
    organizationId:  org._id,
    firstName:       'Sohel',
    lastName:        'Mansuri',
    email:           'demo@salesverse.ai',
    password:        'Demo@1234',   // pre-save hook hashes this
    role:            'org_admin',
    title:           'Founder & Admin',
    phone:           '+91 98765 43210',
    isEmailVerified: true,
    isActive:        true,
    preferences:     { theme: 'light', notifications: { email: true, push: true } },
  });

  const managerUser = await User.create({
    organizationId:  org._id,
    firstName:       'Kavita',
    lastName:        'Rao',
    email:           'manager@salesverse.ai',
    password:        'Demo@1234',
    role:            'sales_manager',
    title:           'Sales Manager',
    phone:           '+91 98123 45678',
    isEmailVerified: true,
    isActive:        true,
    preferences:     { theme: 'light', notifications: { email: true, push: true } },
  });

  const salesRepUser = await User.create({
    organizationId:  org._id,
    firstName:       'Arjun',
    lastName:        'Nair',
    email:           'sales@salesverse.ai',
    password:        'Demo@1234',
    role:            'sales_executive',
    title:           'Sales Representative',
    phone:           '+91 97654 32109',
    isEmailVerified: true,
    isActive:        true,
    preferences:     { theme: 'light', notifications: { email: true, push: true } },
  });

  const team = [demoUser, managerUser, salesRepUser];
  console.log(`   ✅ Admin:   ${demoUser.firstName} ${demoUser.lastName} (${demoUser.email})`);
  console.log(`   ✅ Manager: ${managerUser.firstName} ${managerUser.lastName} (${managerUser.email})`);
  console.log(`   ✅ Sales:   ${salesRepUser.firstName} ${salesRepUser.lastName} (${salesRepUser.email})`);

  // ── 4. Create 50 Leads ────────────────────────────────────────────
  console.log('\n👥 Creating 50 leads...');
  const leadDocs = [];

  // Spread statuses realistically: new(15), contacted(12), qualified(10), unqualified(5), converted(8)
  const statusPlan = [
    ...Array(15).fill('new'),
    ...Array(12).fill('contacted'),
    ...Array(10).fill('qualified'),
    ...Array(5).fill('unqualified'),
    ...Array(8).fill('converted'),
  ];

  const companySizeOptions = ['1-10','11-50','51-200','201-500','501-1000','1000+'];
  const companySizeWeights = [10, 25, 30, 20, 10, 5]; // skew toward SMB / mid-market
  function weightedCompanySize() {
    const total = companySizeWeights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < companySizeOptions.length; i++) {
      if (r < companySizeWeights[i]) return companySizeOptions[i];
      r -= companySizeWeights[i];
    }
    return companySizeOptions[0];
  }

  for (let i = 0; i < 50; i++) {
    const [firstName, lastName] = names[i];
    const company   = companies[i % companies.length];
    const shortCo   = company.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
    const status    = statusPlan[i] || 'new';
    const priority  = ['qualified','converted'].includes(status) ? rand(['high','high','medium'])
                     : ['unqualified','lost'].includes(status)   ? rand(['low','low','medium'])
                     : rand(['medium','medium','high','low']);

    const scoringInput = {
      title:           rand(jobTitles),
      industry:        industries[i % industries.length],
      companySize:     weightedCompanySize(),
      source:          sources[i % sources.length],
      status,
      priority,
      estimatedValue:  status === 'qualified'   ? randInt(500000, 3000000)
                      : status === 'converted'   ? randInt(800000, 5000000)
                      : randInt(50000, 1000000),
      lastContactedAt: ['contacted','qualified','converted'].includes(status) ? daysAgo(randInt(1, 30)) : null,
    };
    const { total: aiScore, breakdown } = calculateLeadScore(scoringInput);

    leadDocs.push({
      organizationId: org._id,
      firstName,
      lastName,
      email:          `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@${shortCo}.com`,
      phone:          phoneNumber(),
      company,
      ...scoringInput,
      aiScore,
      aiScoreDetails: { ...breakdown, lastCalculated: new Date() },
      notes: `Lead via ${rand(['LinkedIn campaign','referral by partner','inbound website form','cold outreach','Mumbai Tech Expo'])}. ${
        status === 'qualified'   ? 'Budget approved ₹' + randInt(5,30) + 'L. Decision expected next month.' :
        status === 'converted'   ? 'Successfully converted. Great fit for enterprise plan.' :
        status === 'contacted'   ? 'Initial contact made. Positive response received.' :
        status === 'unqualified' ? 'No budget this year. Follow up in Q1 next year.' :
        'Freshly added. Needs initial outreach.'
      }`,
      createdBy:        demoUser._id,
      assignedTo:       team[i % team.length]._id,
      createdAt:        daysAgo(randInt(1, 180)),
    });
  }

  const leads = await Lead.insertMany(leadDocs);
  console.log(`   ✅ Created ${leads.length} leads`);

  // ── 5. Create 30 Customers ────────────────────────────────────────
  console.log('\n🏢 Creating 30 customers...');

  // Lifecycle distribution: active(18), onboarding(5), at_risk(4), churned(3)
  const lifecyclePlan = [
    ...Array(18).fill('active'),
    ...Array(5).fill('onboarding'),
    ...Array(4).fill('at_risk'),
    ...Array(3).fill('churned'),
  ];

  const customerDocs = [];
  for (let i = 0; i < 30; i++) {
    const [firstName, lastName] = names[i + 20 < names.length ? i + 20 : i]; // Use different names
    const company         = companies[(i + 5) % companies.length];
    const lifecycleStage  = lifecyclePlan[i];
    const totalSpend      = lifecycleStage === 'active'     ? randInt(500000, 8000000)
                          : lifecycleStage === 'onboarding' ? randInt(100000, 500000)
                          : lifecycleStage === 'at_risk'    ? randInt(200000, 1000000)
                          : randInt(100000, 400000);

    customerDocs.push({
      organizationId: org._id,
      firstName,
      lastName,
      email:          `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g,'').slice(0,10)}.com`,
      phone:          phoneNumber(),
      company,
      industry:       industries[(i + 2) % industries.length],
      lifecycleStage,
      totalSpend,
      convertedFromLead: leads[i]?._id,
      assignedTo:     team[i % team.length]._id,
      createdBy:      demoUser._id,
      notes: lifecycleStage === 'active'     ? `Key account. Renewing in ${randInt(1,9)} months. Very satisfied.`
           : lifecycleStage === 'onboarding' ? `New customer. Onboarding call scheduled. Team of ${randInt(5,50)} users.`
           : lifecycleStage === 'at_risk'    ? `Usage dropped ${randInt(30,60)}% last month. Needs immediate attention.`
           : `Cancelled due to budget cuts. Open to re-engaging next FY.`,
      createdAt: lifecycleStage === 'onboarding' ? daysAgo(randInt(1,30))
               : lifecycleStage === 'churned'    ? daysAgo(randInt(90,365))
               : daysAgo(randInt(30,365)),
    });
  }

  const customers = await Customer.insertMany(customerDocs);
  console.log(`   ✅ Created ${customers.length} customers`);

  // ── 6. Create 25 Deals ────────────────────────────────────────────
  console.log('\n💼 Creating 25 deals...');

  // Stage distribution: prospecting(4), qualification(4), proposal(5), negotiation(4), won(5), lost(3)
  const stagePlan = [
    ...Array(4).fill('prospecting'),
    ...Array(4).fill('qualification'),
    ...Array(5).fill('proposal'),
    ...Array(4).fill('negotiation'),
    ...Array(5).fill('closed_won'),
    ...Array(3).fill('closed_lost'),
  ];

  const stageProb = { prospecting:10, qualification:25, proposal:50, negotiation:75, closed_won:100, closed_lost:0 };

  const dealDocs = [];
  for (let i = 0; i < 25; i++) {
    const stage     = stagePlan[i];
    const isWon     = stage === 'closed_won';
    const isLost    = stage === 'closed_lost';
    const isClosed  = isWon || isLost;
    const value     = isWon          ? randInt(800000, 5000000)
                    : stage === 'negotiation' ? randInt(500000, 3000000)
                    : stage === 'proposal'    ? randInt(300000, 2000000)
                    : randInt(100000, 1500000);

    dealDocs.push({
      organizationId:   org._id,
      title:            dealNames[i],
      customerId:       customers[i % customers.length]._id,
      value,
      stage,
      probability:      stageProb[stage],
      expectedCloseDate: isClosed   ? daysAgo(randInt(1, 60))
                       : stage === 'negotiation' ? daysFromNow(randInt(7, 30))
                       : stage === 'proposal'    ? daysFromNow(randInt(14, 45))
                       : daysFromNow(randInt(30, 90)),
      actualCloseDate:  isWon  ? daysAgo(randInt(1, 60)) : undefined,
      description:      `${dealNames[i]} for ${customers[i % customers.length].company}. ${
        isWon   ? 'Successfully closed. Contract signed.' :
        isLost  ? 'Lost to competitor. Price was main factor.' :
        stage === 'negotiation' ? 'Final negotiation stage. Close expected soon.' :
        stage === 'proposal'    ? 'Proposal submitted. Awaiting client review.' :
        'Early stage. Needs qualification call.'
      }`,
      assignedTo: team[i % team.length]._id,
      createdBy:  demoUser._id,
      createdAt:  isClosed ? daysAgo(randInt(60,120)) : daysAgo(randInt(1,60)),
    });
  }

  const deals = await Deal.insertMany(dealDocs);
  console.log(`   ✅ Created ${deals.length} deals`);

  // ── 7. Create 100 Activities ──────────────────────────────────────
  console.log('\n📅 Creating 100 activities...');

  const typeList = ['call','email','meeting','note','task'];
  const activityDocs = [];

  for (let i = 0; i < 100; i++) {
    const type        = typeList[i % typeList.length];
    const isCompleted = i < 65; // 65 completed, 35 planned/upcoming
    const isOverdue   = !isCompleted && i < 75; // some planned but overdue

    // Link to lead or customer alternately
    const linkToLead     = i < 50;
    const linkedLead     = linkToLead ? leads[i % leads.length]._id : undefined;
    const linkedCustomer = !linkToLead ? customers[i % customers.length]._id : undefined;
    const linkedEntity   = linkToLead ? leads[i % leads.length].company : customers[i % customers.length].company;

    activityDocs.push({
      organizationId: org._id,
      type,
      title:          `${rand(activityData[type])} — ${linkedEntity}`,
      description:    rand(activityDescriptions),
      status:         isCompleted ? 'completed' : 'planned',
      priority:       i % 10 === 0 ? 'high' : i % 3 === 0 ? 'medium' : 'low',
      leadId:         linkedLead,
      customerId:     linkedCustomer,
      createdBy:      demoUser._id,
      assignedTo:     team[i % team.length]._id,
      dueDate:        isCompleted   ? daysAgo(randInt(1, 90))
                    : isOverdue     ? daysAgo(randInt(1, 10))    // overdue
                    : daysFromNow(randInt(1, 21)),                // upcoming
      completedAt:    isCompleted   ? daysAgo(randInt(1, 90)) : undefined,
      duration:       type === 'call' || type === 'meeting' ? randInt(15, 90) : undefined,
      createdAt:      isCompleted   ? daysAgo(randInt(1, 180)) : daysAgo(randInt(0, 7)),
    });
  }

  await Activity.insertMany(activityDocs);
  console.log(`   ✅ Created 100 activities (65 completed, 35 upcoming)`);

  // ── 8. Create 6 months of expenses (for profit/loss + growth trends) ──
  console.log('\n💸 Creating 6 months of expenses...');

  const expenseDocs = [];
  for (let monthsBack = 5; monthsBack >= 0; monthsBack--) {
    const monthDate = new Date();
    monthDate.setMonth(monthDate.getMonth() - monthsBack);
    monthDate.setDate(randInt(1, 5)); // expenses post early in the month

    for (const [category, baseAmount] of Object.entries(expenseBaseline)) {
      // ±10% variance per month so the trend isn't perfectly flat
      const variance = 1 + (randInt(-10, 10) / 100);
      expenseDocs.push({
        organizationId: org._id,
        createdBy:      demoUser._id,
        category,
        amount:         Math.round(baseAmount * variance),
        currency:       'INR',
        date:           monthDate,
        description:    `${category.replace('_', ' ')} — ${monthDate.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
      });
    }
  }

  await Expense.insertMany(expenseDocs);
  console.log(`   ✅ Created ${expenseDocs.length} expense records across 6 months`);
  console.log(`   💡 Edit "expenseBaseline" near the top of this file to change amounts, then re-run: npm run seed`);

  // ── 9. Summary ────────────────────────────────────────────────────
  const [lCount, cCount, dCount, aCount] = await Promise.all([
    Lead.countDocuments({ organizationId: org._id }),
    Customer.countDocuments({ organizationId: org._id }),
    Deal.countDocuments({ organizationId: org._id }),
    Activity.countDocuments({ organizationId: org._id }),
  ]);

  const sixMonthsAgo = daysAgo(180);
  const wonRevenue = deals.filter(d => d.stage === 'closed_won').reduce((s, d) => s + d.value, 0);
  const wonRevenueLast6mo = deals.filter(d => d.stage === 'closed_won' && d.actualCloseDate >= sixMonthsAgo).reduce((s, d) => s + d.value, 0);
  const pipelineVal = deals.filter(d => !['closed_won','closed_lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0);
  const totalExpenses = expenseDocs.reduce((s, e) => s + e.amount, 0);
  const netProfit = wonRevenueLast6mo - totalExpenses;

  console.log('\n══════════════════════════════════════');
  console.log('✅ SEED COMPLETE — Database populated!');
  console.log('══════════════════════════════════════');
  console.log('\n📊 Data Summary:');
  console.log(`   Leads:       ${lCount} (new, contacted, qualified, unqualified, converted)`);
  console.log(`   Customers:   ${cCount} (active, onboarding, at-risk, churned)`);
  console.log(`   Deals:       ${dCount} (across all 6 pipeline stages)`);
  console.log(`   Activities:  ${aCount} (calls, emails, meetings, notes, tasks)`);
  console.log(`   Won Revenue: ₹${(wonRevenue/100000).toFixed(1)}L (all-time), ₹${(wonRevenueLast6mo/100000).toFixed(1)}L (last 6mo)`);
  console.log(`   Pipeline:    ₹${(pipelineVal/100000).toFixed(1)}L`);
  console.log(`   Expenses:    ₹${(totalExpenses/100000).toFixed(1)}L (last 6 months)`);
  console.log(`   Net Profit:  ${netProfit >= 0 ? '₹' + (netProfit/100000).toFixed(1) + 'L' : '-₹' + (Math.abs(netProfit)/100000).toFixed(1) + 'L (loss)'} (last 6mo revenue vs expenses)`);
  console.log('\n🔑 Demo Login Credentials:');
  console.log('   ┌──────────────────────────────────────────────────────┐');
  console.log('   │  Admin    demo@salesverse.ai      ·  Demo@1234          │');
  console.log('   │  Manager  manager@salesverse.ai   ·  Demo@1234          │');
  console.log('   │  Sales    sales@salesverse.ai     ·  Demo@1234          │');
  console.log('   └──────────────────────────────────────────────────────┘');
  console.log('\n🌐 Open: http://localhost:5173');
  console.log('   → Go to /login and use any of the credentials above\n');

  mongoose.connection.close();
  process.exit(0);
}

seed().catch(err => {
  console.error('\n❌ Seed failed:', err.message);
  console.error(err.stack);
  process.exit(1);
});
