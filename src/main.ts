import "./index.css";
import { ColorPicker } from "./lib/colorpicker";
import { _id } from "./lib/utils";

function setColor(color: string) {
  console.log("RETURN COLOR FROM PICKER", color);
  const colorDiv = _id("sample-div");
  if (colorDiv) {
    colorDiv.style.backgroundColor = color;
  }
}

const app = ColorPicker(setColor);

function handleBtnClick(e: MouseEvent) {
  // console.log("MOUSE CLICK", e);
  const target = e.target as HTMLElement;
  // const top = target.offsetTop + target.offsetHeight;
  // const left = target.offsetLeft;
  // app.openPicker({ top, left });
  app.openPicker(undefined, { el: target, position: "right" });
}

function handleLeftBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  // app.openPicker(null, { el: target, position: "left" });
  app.openPicker(undefined, { el: target, position: "right" });
}

function handleRightBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  // app.openPicker(undefined, { el: target, position: "right" });
  app.openPicker(undefined, { el: target, position: "left" });
}

function handleTopBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  // app.openPicker(undefined, { el: target, position: "top" });
  app.openPicker(undefined, { el: target, position: "bottom" });
}

function handleBottomBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  // app.openPicker(undefined, { el: target, position: "bottom" });
  app.openPicker(undefined, { el: target, position: "top" });
}

function handleTopLeftBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  app.openPicker(undefined, { el: target, position: "bottom-right" });
}

function handleTopRightBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  app.openPicker(undefined, { el: target, position: "bottom-left" });
}

function handleBottomLeftBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  app.openPicker(undefined, { el: target, position: "top-right" });
}

function handleBottomRightBtnClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  app.openPicker(undefined, { el: target, position: "top-left" });
}

const btn = _id("btn");
btn?.addEventListener("click", handleBtnClick);
const btnLeft = _id("btn-left");
btnLeft?.addEventListener("click", handleLeftBtnClick);
const btnRight = _id("btn-right");
btnRight?.addEventListener("click", handleRightBtnClick);
const btnTop = _id("btn-top");
btnTop?.addEventListener("click", handleTopBtnClick);
const btnBottom = _id("btn-bottom");
btnBottom?.addEventListener("click", handleBottomBtnClick);
const btnTopLeft = _id("btn-top-left");
btnTopLeft?.addEventListener("click", handleTopLeftBtnClick);
const btnTopRight = _id("btn-top-right");
btnTopRight?.addEventListener("click", handleTopRightBtnClick);
const btnBottomLeft = _id("btn-bottom-left");
btnBottomLeft?.addEventListener("click", handleBottomLeftBtnClick);
const btnBottomRight = _id("btn-bottom-right");
btnBottomRight?.addEventListener("click", handleBottomRightBtnClick);
