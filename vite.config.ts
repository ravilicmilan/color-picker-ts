// vite.config.ts
import { resolve } from "path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "ColorPicker",
      fileName: "colorpicker",
      formats: ["es", "umd"],
    },
    rollupOptions: {
      output: {
        // This is the key change to control UMD exports
        exports: "named",
        extend: true,
        manualChunks: undefined,
      },
    },
    cssCodeSplit: false,
  },
  plugins: [cssInjectedByJsPlugin(), dts()],
});
