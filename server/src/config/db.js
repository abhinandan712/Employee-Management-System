import mongoose from 'mongoose';
import env from './env.js';

const cache = globalThis.__emsMongooseCache || {
  conn: null,
  promise: null,
  listenersAttached: false,
};
globalThis.__emsMongooseCache = cache;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (mongoose.connection.readyState === 2 && cache.promise) {
    await cache.promise;
    return true;
  }

  if (!env.mongoUri || env.mongoUri.includes('<username>')) {
    console.warn(
      '\n[Database Not Configured] MONGODB_URI is missing or still has placeholder values.\n' +
        '  1. Local: copy server/.env.example to server/.env and set MONGODB_URI\n' +
        '  2. Vercel: add MONGODB_URI in Project Settings -> Environment Variables\n'
    );
    return false;
  }

  mongoose.set('strictQuery', true);

  if (!cache.listenersAttached) {
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected successfully');
    });
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });
    cache.listenersAttached = true;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(env.mongoUri, {
        maxPoolSize: env.isVercel ? 5 : 10,
        serverSelectionTimeoutMS: 10000,
        bufferCommands: false,
      })
      .then((m) => {
        cache.conn = m;
        return m;
      })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  await cache.promise;
  return true;
};
