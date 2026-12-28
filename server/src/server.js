import mongoose from 'mongoose';
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';

let server;

const start = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error('Failed to connect to MongoDB Atlas:', err.message);
    process.exit(1);
  }

  server = app.listen(env.port, () => {
    console.log(`EMS Server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Closing server gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log('Server and database connections closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
