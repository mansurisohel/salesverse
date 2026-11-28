import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import { AppError } from '../utils/AppError.js';

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });
  const refreshToken = jwt.sign({ id: userId, jti: uuidv4() }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });
  return { accessToken, refreshToken };
};

export const registerService = async ({ orgName, firstName, lastName, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError('An account with this email already exists.', 409);

  const organization = await Organization.create({
    name: orgName,
    email,
    subscription: {
      plan: 'free',           // fixed: 'trial' is not a valid plan enum
      status: 'trial',        // status allows 'trial' — this is correct
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  const user = await User.create({
    organizationId: organization._id,
    firstName,
    lastName,
    email,
    password,
    role: 'org_admin',
    isEmailVerified: true,
  });

  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user, organization, accessToken, refreshToken };
};

export const loginService = async ({ email, password }) => {
  const user = await User.findOne({ email, isActive: true }).select('+password +refreshToken');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const organization = await Organization.findById(user.organizationId);
  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  return { user, organization, accessToken, refreshToken };
};

export const refreshTokenService = async (token) => {
  if (!token) throw new AppError('Refresh token required.', 401);

  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

export const logoutService = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};
