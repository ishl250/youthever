import 'dotenv/config';
import { createApp } from './server/app';
import { connectDatabase, disconnectDatabase } from './server/db';
import { seedDatabase } from './server/seed';
import { assertAuthConfiguration } from './server/auth';

const PORT = Number(process.env.PORT || 3000);
const KEEP_ALIVE_INITIAL_DELAY_MS = 60_000;
const DEFAULT_KEEP_ALIVE_INTERVAL_MS = 10 * 60_000;

function startKeepAlive(): void {
  const explicitUrl = process.env.KEEP_ALIVE_URL?.trim();
  const renderUrl = process.env.RENDER_EXTERNAL_URL?.trim();
  const appUrl = process.env.APP_URL?.trim();
  const baseUrl =
    renderUrl ||
    (process.env.NODE_ENV === 'production' ? appUrl : '') ||
    '';
  const derivedUrl = baseUrl ? `${baseUrl.replace(/\/$/, '')}/api/health` : '';
  const url = explicitUrl || derivedUrl;
  if (!url) return;

  const configuredInterval = Number(process.env.KEEP_ALIVE_INTERVAL_MS);
  const intervalMs =
    Number.isFinite(configuredInterval) && configuredInterval >= 60_000
      ? configuredInterval
      : DEFAULT_KEEP_ALIVE_INTERVAL_MS;

  const ping = () => {
    void fetch(url, {
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(20_000),
    })
      .then((response) => {
        if (!response.ok) {
          console.warn(`Keep-alive ping returned ${response.status}.`);
        }
      })
      .catch((error: unknown) => {
        console.warn('Keep-alive ping failed:', error);
      });
  };

  setTimeout(ping, KEEP_ALIVE_INITIAL_DELAY_MS).unref();
  setInterval(ping, intervalMs).unref();
}

async function startServer(): Promise<void> {
  assertAuthConfiguration();
  await connectDatabase();
  await seedDatabase();

  const app = await createApp();
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Youth Ever Taskforce Foundation server running on http://0.0.0.0:${PORT}`);
  });

  startKeepAlive();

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
