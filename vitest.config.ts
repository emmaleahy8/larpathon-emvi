import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // Tests arrive with the case engine in step E2.
  test: { passWithNoTests: true },
});
