import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error('Serverless MongoDB connection error:', err.message);
    if (req.url?.startsWith('/api/health')) {
      return app(req, res);
    }
    return res.status(503).json({
      success: false,
      message: 'Database connection failed. Verify MONGODB_URI and Atlas Network Access (0.0.0.0/0).',
    });
  }

  return app(req, res);
}
