import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Load .env.test so tests use the wariplus_test database
    envFiles: [".env.test"],
    // Run DB tests sequentially — parallel runs on a shared DB cause
    // teardown race conditions.
    pool: "forks",
    poolOptions: {
      forks: { singleFork: true },
    },
    testTimeout: 30_000, // DB tests can be slow on first run
    reporters: ["verbose"],
  },
});
