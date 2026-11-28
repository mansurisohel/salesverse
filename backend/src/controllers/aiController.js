import * as aiService from '../ai/aiService.js';
import Lead from '../models/Lead.js';
import { AppError } from '../utils/AppError.js';

export const generateEmail = async (req, res, next) => {
  try {
    const result = await aiService.generateEmail(req.body);
    res.status(200).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

export const summarizeMeeting = async (req, res, next) => {
  try {
    const result = await aiService.summarizeMeeting(req.body);
    res.status(200).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

export const getSalesForecast = async (req, res, next) => {
  try {
    const result = await aiService.getSalesForecast(req.organizationId);
    res.status(200).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

export const askAssistant = async (req, res, next) => {
  try {
    if (!req.body.question?.trim()) {
      return next(new AppError('Question is required.', 400));
    }
    const result = await aiService.askAssistant({
      question: req.body.question,
      organizationId: req.organizationId,
      conversationHistory: Array.isArray(req.body.conversationHistory) ? req.body.conversationHistory : [],
    });
    res.status(200).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

export const scoreLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, organizationId: req.organizationId });
    if (!lead) return next(new AppError('Lead not found.', 404));

    const { total, breakdown } = aiService.calculateLeadScore(lead);
    const explanation = await aiService.explainLeadScore(lead, { total, breakdown });

    lead.aiScore = total;
    lead.aiScoreDetails = { ...breakdown, explanation, lastCalculated: new Date() };
    await lead.save();

    res.status(200).json({ status: 'success', data: { lead, score: total, breakdown, explanation } });
  } catch (err) { next(err); }
};
