import 'dotenv/config';
import app from './app.js';
import { testConnection } from './config/db.js';
import { runSeed } from './config/seed.js';
import { assertJwtSecretConfigured } from './config/jwt.js';
import { startSessionExpiryCleanup } from './services/sessionExpiryService.js';

const PORT = process.env.PORT || 5000;

async function start() {
  assertJwtSecretConfigured();
  await testConnection();
  // Seed admin user in all environments so the app is usable on first deploy
  await runSeed();
  app.listen(PORT, () => {
    startSessionExpiryCleanup();
    console.log(`MediKiosk server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('Healthcare Intake System');
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
