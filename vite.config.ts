import { resolve } from "path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "ColorPicker",
      fileName: "index",
    },
    rollupOptions: {
      // You can add external dependencies here if needed
      // external: ['some-dependency'],
    },
  },
  plugins: [dts()], // This generates declaration files (.d.ts)
});
