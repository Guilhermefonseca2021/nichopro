import path from "node:path";
import { defineConfig } from "vitest/config";

// Mesmo alias "@/..." do tsconfig, para os testes importarem a lib
// do mesmo jeito que o código da aplicação importa.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
