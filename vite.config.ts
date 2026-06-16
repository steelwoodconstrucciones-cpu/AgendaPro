import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    ssr: false, // <-- ¡ESTA ES LA MAGIA! Desactiva el modo servidor para forzar el index.html
    server: { entry: "server" },
  },
  vite: {
    base: '/AgendaPro/', 
  }
});