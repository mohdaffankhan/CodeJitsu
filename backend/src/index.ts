import app from "./app";
import { config } from "./config/config";
import { db } from "./libs/db";

const server = app.listen(config.port, () => {
  console.log(
    `CodeJitsu API on :${config.port} (env=${config.env}, tutor=${config.llm.provider}${
      config.llm.provider === "openai" ? `/${config.llm.model}` : ""
    }, redis=${config.redisUrl ? "on" : "in-memory"})`
  );
});

const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await db.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
