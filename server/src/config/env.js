import dotenv from 'dotenv';

dotenv.config();

const isVercel = Boolean(process.env.VERCEL);

const env = {
  nodeEnv: process.env.NODE_ENV || (isVercel ? 'production' : 'development'),
  isProd: (process.env.NODE_ENV || (isVercel ? 'production' : 'development')) === 'production',
  isVercel,
  port: Number(process.env.PORT) || 5000,
  clientUrl:
    process.env.CLIENT_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173'),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_fallback_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'ems_token',
};

export default env;
