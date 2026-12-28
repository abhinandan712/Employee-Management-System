import mongoose from 'mongoose';
import env from './env.js';

export const connectDB = async () => {
  if (!env.mongoUri || env.mongoUri.includes('<username>')) {
    console.warn(
      '\n[Database Not Configured] server/.env is missing or MONGODB_URI still has placeholder values.\n' +
        '  1. Copy server/.env.example to server/.env\n' +
        '  2. Paste your real MongoDB Atlas connection string into MONGODB_URI\n' +
        '  3. Run "npm run seed" to load demo accounts & sample data\n' +
        '  4. Restart the server\n'
    );
    return false;
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log('MongoDB Atlas connected successfully');
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  await mongoose.connect(env.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  return true;
};
