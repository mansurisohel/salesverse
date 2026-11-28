import * as analyticsService from '../analytics/analyticsService.js';

export const getDashboard = async (req, res, next) => {
  try {
    const data = await analyticsService.getDashboardStats(req.organizationId);
    res.status(200).json({ status: 'success', data });
  } catch (err) { next(err); }
};

export const getRevenue = async (req, res, next) => {
  try {
    const data = await analyticsService.getRevenueChart(req.organizationId, req.query.period || 12);
    res.status(200).json({ status: 'success', data });
  } catch (err) { next(err); }
};

export const getLeadSources = async (req, res, next) => {
  try {
    const data = await analyticsService.getLeadSourceChart(req.organizationId);
    res.status(200).json({ status: 'success', data });
  } catch (err) { next(err); }
};

export const getPipelineFunnel = async (req, res, next) => {
  try {
    const data = await analyticsService.getPipelineFunnel(req.organizationId);
    res.status(200).json({ status: 'success', data });
  } catch (err) { next(err); }
};

export const getFinancials = async (req, res, next) => {
  try {
    const data = await analyticsService.getFinancials(req.organizationId, req.query.months || 6);
    res.status(200).json({ status: 'success', data });
  } catch (err) { next(err); }
};
