import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config.js';

async function start() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log(`[DB] Connected to MongoDB: ${config.mongodbUri}`);

    const app = createApp();
    app.listen(config.port, () => {
      console.log(`[API] Skill Decay Tracker listening on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error('[Startup Error] Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
