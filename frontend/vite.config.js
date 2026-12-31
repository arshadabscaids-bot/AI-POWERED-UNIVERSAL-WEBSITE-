
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const mainHtml = fileURLToPath(
  new URL("./index.html", import.meta.url)
);

const publicHtml = fileURLToPath(
  new URL("./public.html", import.meta.url)
);

export default defineConfig({
  plugins: [react()],

  build: {
    outDir: "dist",
    emptyOutDir: true,

    rollupOptions: {
      input: {
        main: mainHtml,
        public: publicHtml
      }
    }
  }
});
