import * as leadService from '../services/leadService.js';

export const getLeads = async (req, res, next) => {
  try {
    const result = await leadService.getLeads(req.organizationId, req.query);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) { next(error); }
};

export const getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.getLeadById(req.organizationId, req.params.id);
    res.status(200).json({ status: 'success', data: { lead } });
  } catch (error) { next(error); }
};

export const createLead = async (req, res, next) => {
  try {
    const lead = await leadService.createLead(req.organizationId, req.user._id, req.body);
    res.status(201).json({ status: 'success', data: { lead } });
  } catch (error) { next(error); }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await leadService.updateLead(req.organizationId, req.params.id, req.body);
    res.status(200).json({ status: 'success', data: { lead } });
  } catch (error) { next(error); }
};

export const deleteLead = async (req, res, next) => {
  try {
    await leadService.deleteLead(req.organizationId, req.params.id);
    res.status(200).json({ status: 'success', message: 'Lead deleted successfully.' });
  } catch (error) { next(error); }
};

export const getLeadStats = async (req, res, next) => {
  try {
    const stats = await leadService.getLeadStats(req.organizationId);
    res.status(200).json({ status: 'success', data: stats });
  } catch (error) { next(error); }
};
