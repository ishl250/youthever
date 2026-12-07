import 'dotenv/config';
import { createApp } from './server/app';
import { connectDatabase, disconnectDatabase } from './server/db';
import { seedDatabase } from './server/seed';
import { assertAuthConfiguration } from './server/auth';
import { initializeRealtime } from './server/realtime';

const PORT = Number(process.env.PORT || 3000);

async function startServer(): Promise<void> {
  assertAuthConfiguration();
  await connectDatabase();
  await seedDatabase();

  const app = await createApp();
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Youth Ever Taskforce Foundation server running on http://0.0.0.0:${PORT}`);
  });
  initializeRealtime(server);

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      disconnectDatabase()
        .catch((error) => console.error('Failed to disconnect MongoDB:', error))
        .finally(() => process.exit(0));
    });

    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Server failed to start:', error);
  process.exit(1);
});
