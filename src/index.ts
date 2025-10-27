import { ColorPicker } from "./lib/colorpicker";
// Export your named export for ES Module builds
export { ColorPicker };

// Manually expose the function to the global window object for UMD builds
if (typeof window !== "undefined") {
  window.ColorPicker = ColorPicker;
}
