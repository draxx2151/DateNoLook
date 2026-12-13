import { createApp } from "./app.js";
import { getEnv } from "./config/env.js";
import { prisma } from "./db/prisma.js";

async function bootstrap() {
  const env = getEnv();

  await prisma.$connect();

  const app = createApp({ prisma, env });
  const server = app.listen(env.PORT, () => {
    console.log(
      `[datenolook-server] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch(async (err) => {
  console.error("[datenolook-server] Startup failed:", err);
  await prisma.$disconnect();
  process.exit(1);
});
