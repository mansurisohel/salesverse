import Lead from '../models/Lead.js';
import Customer from '../models/Customer.js';
import Deal from '../models/Deal.js';
import Activity from '../models/Activity.js';
import Expense from '../models/Expense.js';

export const getDashboardStats = async (organizationId) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  try {
    const [totalLeads, leadsThisMonth, leadsLastMonth, totalCustomers, customersThisMonth, activeDeals, dealStats, recentActivities] = await Promise.all([
      Lead.countDocuments({ organizationId, isDeleted: false }),
      Lead.countDocuments({ organizationId, isDeleted: false, createdAt: { $gte: startOfMonth } }),
      Lead.countDocuments({ organizationId, isDeleted: false, createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Customer.countDocuments({ organizationId, isDeleted: false }),
      Customer.countDocuments({ organizationId, isDeleted: false, createdAt: { $gte: startOfMonth } }),
      Deal.countDocuments({ organizationId, isDeleted: false, stage: { $nin: ['closed_won', 'closed_lost'] } }),
      Deal.aggregate([
        { $match: { organizationId, isDeleted: false } },
        { $group: { _id: null, totalPipeline: { $sum: { $cond: [{ $nin: ['$stage', ['closed_won', 'closed_lost']] }, '$value', 0] } }, wonRevenue: { $sum: { $cond: [{ $eq: ['$stage', 'closed_won'] }, '$value', 0] } }, wonCount: { $sum: { $cond: [{ $eq: ['$stage', 'closed_won'] }, 1, 0] } }, lostCount: { $sum: { $cond: [{ $eq: ['$stage', 'closed_lost'] }, 1, 0] } } } },
      ]),
      Activity.find({ organizationId, isDeleted: false }).sort({ createdAt: -1 }).limit(8).populate('createdBy', 'firstName lastName avatar').lean(),
    ]);

    const ds = dealStats[0] || { totalPipeline: 0, wonRevenue: 0, wonCount: 0, lostCount: 0 };
    const conversionRate = (ds.wonCount + ds.lostCount) > 0 ? Math.round((ds.wonCount / (ds.wonCount + ds.lostCount)) * 100) : 0;
    const leadGrowth = leadsLastMonth > 0 ? Math.round(((leadsThisMonth - leadsLastMonth) / leadsLastMonth) * 100) : 0;

    return { metrics: { totalLeads, leadsThisMonth, leadGrowth, totalCustomers, customersThisMonth, activeDeals, totalPipeline: ds.totalPipeline, wonRevenue: ds.wonRevenue, conversionRate }, recentActivities };
  } catch (err) {
    throw err;
  }
};

export const getRevenueChart = async (organizationId, period = 12) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - parseInt(period));
  const data = await Deal.aggregate([
    { $match: { organizationId, isDeleted: false, stage: 'closed_won', actualCloseDate: { $gte: startDate } } },
    { $group: { _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } }, revenue: { $sum: '$value' }, deals: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  return data.map((d) => ({
    month: new Date(d._id.year, d._id.month - 1).toLocaleString('default', { month: 'short', year: '2-digit' }),
    revenue: d.revenue, deals: d.deals,
  }));
};

export const getLeadSourceChart = async (organizationId) => {
  return Lead.aggregate([
    { $match: { organizationId, isDeleted: false } },
    { $group: { _id: '$source', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
    { $sort: { count: -1 } },
  ]);
};

export const getPipelineFunnel = async (organizationId) => {
  const stages = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won'];
  const data = await Deal.aggregate([
    { $match: { organizationId, isDeleted: false, stage: { $in: stages } } },
    { $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } },
  ]);
  return stages.map((stage) => {
    const found = data.find((d) => d._id === stage);
    return { stage, count: found?.count || 0, value: found?.value || 0 };
  });
};

// Profit/loss + growth trend — revenue from won deals, costs from Expense records.
export const getFinancials = async (organizationId, months = 6) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - parseInt(months));

  const [revenueByMonth, expensesByMonth, expensesByCategory] = await Promise.all([
    Deal.aggregate([
      { $match: { organizationId, isDeleted: false, stage: 'closed_won', actualCloseDate: { $gte: startDate } } },
      { $group: { _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } }, revenue: { $sum: '$value' } } },
    ]),
    Expense.aggregate([
      { $match: { organizationId, isDeleted: false, date: { $gte: startDate } } },
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, expenses: { $sum: '$amount' } } },
    ]),
    Expense.aggregate([
      { $match: { organizationId, isDeleted: false, date: { $gte: startDate } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]),
  ]);

  // Merge revenue + expenses into one month-keyed map so months with only
  // one side (e.g. expenses but no closed deal that month) still show up.
  const monthMap = new Map();
  const keyOf = (y, m) => `${y}-${m}`;
  const labelOf = (y, m) => new Date(y, m - 1).toLocaleString('default', { month: 'short', year: '2-digit' });

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = keyOf(d.getFullYear(), d.getMonth() + 1);
    monthMap.set(key, { month: labelOf(d.getFullYear(), d.getMonth() + 1), revenue: 0, expenses: 0 });
  }
  revenueByMonth.forEach(r => {
    const key = keyOf(r._id.year, r._id.month);
    if (monthMap.has(key)) monthMap.get(key).revenue = r.revenue;
  });
  expensesByMonth.forEach(e => {
    const key = keyOf(e._id.year, e._id.month);
    if (monthMap.has(key)) monthMap.get(key).expenses = e.expenses;
  });

  const trend = [...monthMap.values()].map(m => ({
    ...m,
    profit: m.revenue - m.expenses,
  }));

  const totalRevenue  = trend.reduce((s, m) => s + m.revenue, 0);
  const totalExpenses = trend.reduce((s, m) => s + m.expenses, 0);
  const netProfit     = totalRevenue - totalExpenses;
  const profitMargin  = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // Growth: this month's revenue vs previous month's
  const thisMonth = trend[trend.length - 1]?.revenue || 0;
  const lastMonth  = trend[trend.length - 2]?.revenue || 0;
  const revenueGrowth = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : (thisMonth > 0 ? 100 : 0);

  return {
    trend,
    totalRevenue,
    totalExpenses,
    netProfit,
    profitMargin,
    revenueGrowth,
    expensesByCategory: expensesByCategory.map(c => ({ category: c._id, total: c.total })),
  };
};
