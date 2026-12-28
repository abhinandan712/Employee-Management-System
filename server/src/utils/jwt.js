import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const signToken = (payload) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

// Same-domain deployment (unified Vercel + local Vite proxy) uses SameSite=Lax securely
const baseCookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'lax',
  path: '/',
};

export const cookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, cookieOptions);
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, baseCookieOptions);
};
