import { createServer } from 'node:http';
import { app } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDb();

  const server = createServer(app);
  server.listen(env.port, () => {
    console.log(`AI Memory Assistant API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
