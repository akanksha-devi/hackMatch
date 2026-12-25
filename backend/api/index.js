import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel Function Error]:', err);
    const payload = JSON.stringify({
      success: false,
      message: 'Serverless database connection error',
    });
    if (typeof res.status === 'function' && typeof res.json === 'function') {
      return res.status(500).json(JSON.parse(payload));
    }
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(payload);
  }
}
