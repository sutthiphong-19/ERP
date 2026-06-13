import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "node:path";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vue: ["vue", "vue-router", "pinia"],
          primevue: ["primevue/config", "primevue/button", "primevue/dialog", "primevue/iconfield", "primevue/inputicon", "primevue/inputtext", "primevue/message", "primevue/password", "primevue/tag"],
          grid: ["ag-grid-community", "ag-grid-vue3"],
        },
      },
    },
  },
});
