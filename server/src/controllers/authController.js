import crypto from 'node:crypto';
import env from '../config/env.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

const generateEmployeeId = async () => {
  const count = await Employee.countDocuments();
  let num = count + 1;
  let candidate = `EMP-${String(num).padStart(4, '0')}`;
  while (await Employee.exists({ employeeId: candidate })) {
    num += 1;
    candidate = `EMP-${String(num).padStart(4, '0')}`;
  }
  return candidate;
};

const ensureEmployeeProfile = async (user) => {
  if (user.employee) return user;

  const email = user.email.toLowerCase();
  let employee = await Employee.findOne({ email });

  if (!employee) {
    let dept = await Department.findOne({ status: 'active' }).sort({ createdAt: 1 });
    if (!dept) {
      dept = await Department.create({
        name: 'General',
        code: 'GEN',
        description: 'Default department for new accounts',
        location: 'Remote',
      });
    }

    const parts = (user.name || 'New User').trim().split(/\s+/);
    const firstName = parts[0] || 'New';
    const lastName = parts.slice(1).join(' ') || 'Member';
    const employeeId = await generateEmployeeId();

    employee = await Employee.create({
      employeeId,
      firstName,
      lastName,
      email,
      department: dept._id,
      designation: 'Team Member',
      employmentType: 'full-time',
      status: 'active',
      salary: { basic: 0, allowances: 0, deductions: 0 },
    });
  }

  user.employee = employee._id;
  await user.save({ validateBeforeSave: false });
  await user.populate({
    path: 'employee',
    select: 'employeeId firstName lastName email department designation status leaveBalance',
    populate: { path: 'department', select: 'name code' },
  });
  return user;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'employee',
    lastLogin: new Date(),
  });

  await ensureEmployeeProfile(user);

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user: user.toSafeJSON() },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password')
    .populate({
      path: 'employee',
      select: 'employeeId firstName lastName email department designation status leaveBalance',
      populate: { path: 'department', select: 'name code' },
    });

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact HR.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  await ensureEmployeeProfile(user);

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user: user.toSafeJSON() },
  });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  await ensureEmployeeProfile(req.user);
  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() },
  });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email, isActive: true });

  const genericMessage =
    'If an account with that email exists, a password reset link has been generated.';

  if (!user) {
    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const clientOrigin =
    req.headers.origin ||
    (host ? `${proto}://${host}` : env.clientUrl.split(',')[0].trim());
  const resetUrl = `${clientOrigin}/reset-password/${rawToken}`;

  if (!env.isProd) {
    console.log(`\n[Password Reset] ${user.email} -> ${resetUrl}\n`);
  }

  return res.status(200).json({
    success: true,
    message: genericMessage,
    ...(!env.isProd && {
      data: {
        resetUrl,
        resetToken: rawToken,
        expiresInMinutes: 15,
      },
    }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
    isActive: true,
  })
    .select('+passwordResetToken +passwordResetExpires')
    .populate({
      path: 'employee',
      select: 'employeeId firstName lastName email department designation status leaveBalance',
      populate: { path: 'department', select: 'name code' },
    });

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired.');
  }

  user.password = newPassword;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  user.lastLogin = new Date();
  await user.save();

  const authToken = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, authToken);

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You are now signed in.',
    data: { user: user.toSafeJSON() },
  });
});
