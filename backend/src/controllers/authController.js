import { logAction } from './auditController.js';
import * as authService from '../services/authService.js';
import Organization from '../models/Organization.js';
import { AppError } from '../utils/AppError.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = async (req, res, next) => {
  try {
    const { orgName, firstName, lastName, email, password } = req.body;
    const { user, organization, accessToken, refreshToken } = await authService.registerService({
      orgName, firstName, lastName, email, password,
    });
    logAction({
      organizationId: user.organizationId,
      userId: user._id,
      action: 'REGISTER',
      entity: 'User',
      entityId: user._id,
      description: `${user.firstName} ${user.lastName} created account`,
      ipAddress: req.ip,
    });
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(201).json({
      status: 'success',
      message: 'Account created successfully.',
      data: { user, organization, accessToken },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, organization, accessToken, refreshToken } = await authService.loginService({ email, password });
    logAction({
      organizationId: user.organizationId,
      userId: user._id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      description: `${user.firstName} ${user.lastName} logged in`,
      ipAddress: req.ip,
    });
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(200).json({
      status: 'success',
      message: 'Logged in successfully.',
      data: { user, organization, accessToken },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    const { accessToken, refreshToken } = await authService.refreshTokenService(token);
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(200).json({ status: 'success', data: { accessToken } });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logoutService(req.user._id);
    res.clearCookie('refreshToken');
    res.status(200).json({ status: 'success', message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.user.organizationId);
    res.status(200).json({
      status: 'success',
      data: { user: req.user, organization },
    });
  } catch (error) {
    next(error);
  }
};
