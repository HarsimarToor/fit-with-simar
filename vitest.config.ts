import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Lets tests import with "@/..." just like the app does.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
  },
});
