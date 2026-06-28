import http from 'node:http';

import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './lib/mongoose';
import { logger } from './lib/logger';
import { seedDevelopmentData } from './lib/seed';
import { attachRealtimeServer } from './realtime/socket';

const app = createApp();
const server = http.createServer(app);

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    logger.error({ port: env.PORT }, `Port ${env.PORT} is already in use. Stop the existing backend or change PORT.`);
    process.exit(1);
  }
});

const bootstrap = async () => {
  await connectDatabase();
  await seedDevelopmentData();
  attachRealtimeServer(server);

  const shutdown = async () => {
    logger.info('Shutting down Routeshare API');
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  server.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'Routeshare API listening');
  });
};

void bootstrap().catch((error) => {
  logger.error(error, 'Failed to boot Routeshare API');
  process.exit(1);
});
