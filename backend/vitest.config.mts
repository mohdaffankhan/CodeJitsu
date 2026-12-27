import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-test-secret-123",
      LLM_PROVIDER: "mock",
      TUTOR_GLOBAL_DAILY_BUDGET_USD: "0.05",
    },
  },
});
