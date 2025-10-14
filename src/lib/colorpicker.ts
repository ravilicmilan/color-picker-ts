import "./colorpicker.css";
import {
  _id,
  _create,
  _applyStyles,
  intToHex,
  hexToInt,
  validateRgbValue,
  validateHexValue,
  map,
  rgbToHsl,
  lerp,
  hslToRgb,
  getHiddenElementDimensions,
  validatePosition,
} from "./utils";

import type {
  StateType,
  RGB,
  PositionType,
  PositionConfigType,
  PickerReturnType,
} from "./types";

export default function ColorPicker(
  cb: (color: string) => void
): PickerReturnType {
  const state: StateType = {
    color: "rgb(255, 0, 0)",
    historyArr: [],
    el: null,
    colorSpan: null,
    colorCode: null,
    historyWrapper: null,
    callback: cb,
    isCodeHex: true,
    r: 255,
    g: 0,
    b: 0,
    hex: "#ff0000",
    swatchArr: [],
    colorSelector: null,
    swatchSelector: null,
    canvasX: 360,
    canvasY: 0,
    colorCodeHexWrapper: null,
    colorRgbWrapper: null,
    rInput: null,
    gInput: null,
    bInput: null,
    swatchX: 0,
    colorHexCode: null,
    colorArr: [],
    hsl: [360, 100, 50],
    pickerWidth: 400,
    pickerHeight: 430,
  };

  const CANVAS_WIDTH = 360;
  const CANVAS_HEIGHT = 180;
  const SWATCH_WIDTH = 180;
  const SWATCH_HEIGHT = 20;
  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;
  let swatchCanvas: HTMLCanvasElement;
  let swatchCtx: CanvasRenderingContext2D;

  function createColorPicker() {
    state.el = _create(
      {
        el: "div",
        id: "color-picker-wrapper",
        className: ["flex-column", "flex-start"],
      },
      document.body
    );

    _create(
      {
        el: "span",
        id: "header",
        innerHTML: "Color Picker",
        className: ["flex-column", "flex-center"],
      },
      state.el
    );

    const canvasWrapper = _create(
      { el: "div", id: "canvas-wrapper" },
      state.el
    );

    state.colorSelector = _create(
      {
        el: "div",
        id: "color-selector",
        className: ["flex-column", "flex-center"],
      },
      canvasWrapper
    );

    _create(
      {
        el: "div",
        id: "color-selector-inner",
      },
      state.colorSelector
    );

    canvas = _create(
      { el: "canvas", id: "canvas" },
      canvasWrapper
    ) as HTMLCanvasElement;
    canvas.setAttribute("width", String(CANVAS_WIDTH));
    canvas.setAttribute("height", String(CANVAS_HEIGHT));
    ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    }) as CanvasRenderingContext2D;

    repaintCanvas(255, 0, 0);

    const swatchWrapper = _create(
      { el: "div", id: "swatch-wrapper" },
      state.el
    );

    swatchCanvas = _create(
      { el: "canvas", id: "swatch-canvas" },
      swatchWrapper
    ) as HTMLCanvasElement;
    swatchCanvas.setAttribute("width", String(SWATCH_WIDTH));
    swatchCanvas.setAttribute("height", String(SWATCH_HEIGHT));
    swatchCtx = swatchCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as CanvasRenderingContext2D;

    state.swatchSelector = _create(
      { el: "div", id: "swatch-selector" },
      swatchWrapper
    );

    paintSwatchCanvas();

    const row = _create(
      {
        el: "div",
        className: ["flex-row", "flex-center", "row"],
      },
      state.el
    );

    state.colorSpan = _create({ el: "div", id: "color-span" }, row);

    const codeSwitchWrapper = _create(
      {
        el: "div",
        id: "code-switch-wrapper",
        className: ["flex-column", "flex-space-around"],
      },
      row
    );

    _create({ el: "div", id: "code-switch-up-arrow" }, codeSwitchWrapper);

    _create({ el: "div", id: "code-switch-down-arrow" }, codeSwitchWrapper);

    const colorCodeWrapper = _create(
      {
        el: "div",
        id: "color-code-wrapper",
        className: ["flex-row", "flex-center"],
      },
      row
    );

    state.colorCodeHexWrapper = _create(
      {
        el: "div",
        id: "color-code-hex-wrapper",
        className: ["flex-row", "flex-space-around"],
      },
      colorCodeWrapper
    );

    _create(
      {
        el: "span",
        id: "color-hex-code-label",
        className: ["flex-column", "flex-inline", "flex-center"],
        innerHTML: "HEX",
      },
      state.colorCodeHexWrapper
    );

    state.colorHexCode = _create(
      {
        el: "input",
        type: "text",
        id: "color-hex-code",
        className: ["flex-column", "flex-inline", "flex-center"],
      },
      state.colorCodeHexWrapper
    ) as HTMLInputElement;

    state.colorHexCode.value = state.hex;

    state.colorRgbWrapper = _create(
      {
        el: "div",
        id: "color-rgb-wrapper",
        className: ["flex-row", "flex-space-around"],
      },
      colorCodeWrapper
    );
    state.colorRgbWrapper.style.display = "none";

    _create(
      {
        el: "span",
        className: ["flex-inline", "flex-center", "color-rgb-label"],
        innerHTML: "R",
      },
      state.colorRgbWrapper
    );

    state.rInput = _create(
      {
        el: "input",
        type: "text",
        id: "color-r-code",
        className: ["flex-inline", "flex-center", "color-rgb-input"],
      },
      state.colorRgbWrapper
    ) as HTMLInputElement;

    state.rInput.value = String(state.r);

    _create(
      {
        el: "span",
        innerHTML: "G",
        className: ["flex-inline", "flex-center", "color-rgb-label"],
      },
      state.colorRgbWrapper
    );

    state.gInput = _create(
      {
        el: "input",
        type: "text",
        id: "color-g-code",
        className: ["flex-inline", "flex-center", "color-rgb-input"],
      },
      state.colorRgbWrapper
    ) as HTMLInputElement;
    state.gInput.value = String(state.g);

    _create(
      {
        el: "span",
        innerHTML: "B",
        className: ["flex-inline", "flex-center", "color-rgb-label"],
      },
      state.colorRgbWrapper
    );

    state.bInput = _create(
      {
        el: "input",
        type: "text",
        id: "color-b-code",
        className: ["flex-inline", "flex-center", "color-rgb-input"],
      },
      state.colorRgbWrapper
    ) as HTMLInputElement;
    state.bInput.value = String(state.b);

    state.historyWrapper = _create(
      {
        el: "div",
        id: "history-wrapper",
        className: ["flex-row", "flex-start"],
      },
      state.el
    );

    const bottomRow = _create(
      {
        el: "div",
        id: "bottom-row",
        className: ["flex-row", "flex-space-around", "row"],
      },
      state.el
    );

    const transparentBtn = _create(
      {
        el: "div",
        id: "transparent-btn",
        innerHTML: "Transparent",
        className: ["flex-column", "flex-center"],
      },
      bottomRow
    );

    const closeBtn = _create(
      {
        el: "div",
        id: "close-picker-btn",
        innerHTML: "Close",
        className: ["flex-column", "flex-center"],
      },
      bottomRow
    );

    closeBtn.addEventListener("click", onClosePicker);
    canvas.addEventListener("click", onCanvasColorClick);
    swatchCanvas.addEventListener("click", onSwatchCanvasClick);
    transparentBtn.addEventListener("click", onTransparentClick);
    state.colorHexCode.addEventListener("input", onColorHexChange);
    state.rInput.addEventListener("input", onColorRgbChange);
    state.gInput.addEventListener("input", onColorRgbChange);
    state.bInput.addEventListener("input", onColorRgbChange);
    codeSwitchWrapper.addEventListener("click", toggleColorCode);
  }

  function getRGBValues(
    e: MouseEvent,
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D
  ): RGB {
    const { clientWidth, clientHeight, width, height } = canvas;
    const rgbValue = ctx.getImageData(
      (e.offsetX / clientWidth) * width,
      (e.offsetY / clientHeight) * height,
      1,
      1
    );
    const data = rgbValue.data;
    const rgb = { r: data[0], g: data[1], b: data[2] };

    return rgb;
  }

  function onCanvasColorClick(e: MouseEvent) {
    const { r, g, b } = getRGBValues(e, canvas, ctx);
    state.canvasX = (e.offsetX / canvas.clientWidth) * canvas.width;
    state.canvasY = (e.offsetY / canvas.clientHeight) * canvas.height;
    const { h, s, l } = rgbToHsl(r, g, b, true);
    updateState({ r, g, b, hsl: [h, s, l] }, false);
    updateColor();
    updateColorSelector();
  }

  function onSwatchCanvasClick(e: MouseEvent) {
    const { r, g, b } = getRGBValues(e, swatchCanvas, swatchCtx); // we only need new hue
    const { h: newH } = rgbToHsl(r, g, b, true);
    const [, oldS, oldL] = state.hsl;
    const { r: newR, g: newG, b: newB } = hslToRgb(newH, oldS, oldL);
    const { h: oldH, s: newS, l: newL } = rgbToHsl(newR, newG, newB, true);
    updateState({ r: newR, g: newG, b: newB, hsl: [oldH, newS, newL] }, false);
    updateColor();
    updateCanvas();
  }

  function updateCanvas() {
    const { r, g, b } = state;
    repaintCanvas(r, g, b);
    const { h, s, l } = rgbToHsl(r, g, b, true);
    updateColorSelectorPosition(s, l);
    updateColorSelector();
    updateSwatchSelectorPosition(h);
    updateSwatchSelector();
  }

  function updateColorSelectorPosition(s: number, l: number) {
    for (let y = 0; y < 180; y++) {
      for (let x = 0; x < 360; x++) {
        const currentHsl = state.colorArr[y][x];
        if (
          Math.floor(s) === Math.floor(currentHsl.s) &&
          Math.floor(l) === Math.floor(currentHsl.l)
        ) {
          state.canvasX = x;
          state.canvasY = y;
          break;
        }
      }
    }
  }

  function updateSwatchSelectorPosition(h: number) {
    for (let swatch of state.swatchArr) {
      if (swatch.hsl[0] === h) {
        state.swatchX = swatch.x;
        break;
      }
    }
  }

  function updateState(obj: Partial<StateType>, shouldUpdate = true) {
    Object.assign(state, obj);

    if (
      state.rInput !== null &&
      state.gInput !== null &&
      state.bInput !== null &&
      state.colorHexCode !== null
    ) {
      if (Object.keys(obj).length === 3) {
        if (
          "r" in obj &&
          typeof obj.r === "number" &&
          "g" in obj &&
          typeof obj.g === "number" &&
          "b" in obj &&
          typeof obj.b === "number"
        ) {
          const rHex = intToHex(obj.r);
          const gHex = intToHex(obj.g);
          const bHex = intToHex(obj.b);

          if (rHex && gHex && bHex) {
            state.hex = `#${rHex}${gHex}${bHex}`;
            state.colorHexCode.value = state.hex;
          }

          state.rInput.value = String(obj.r);
          state.gInput.value = String(obj.g);
          state.bInput.value = String(obj.b);
          state.color = `rgb(${String(obj.r)}, ${obj.g}, ${obj.b})`;
          const { h, s, l } = rgbToHsl(obj.r, obj.g, obj.b);
          state.hsl = [h, s, l];
        }
      } else if (obj.hasOwnProperty("hex")) {
        state.color = state.hex;
        const rgbObj = hexToInt(state.hex);
        if (rgbObj !== undefined) {
          const { r, g, b } = rgbObj;
          state.r = r;
          state.g = g;
          state.b = b;
          state.rInput.value = String(r);
          state.gInput.value = String(g);
          state.bInput.value = String(b);
          const { h, s, l } = rgbToHsl(r, g, b);
          state.hsl = [h, s, l];
        }
      } else {
        state.color = `rgb(${state.r}, ${state.g}, ${state.b})`;
        state.hex = `#${intToHex(state.r)}${intToHex(state.g)}${intToHex(
          state.b
        )}`;
        state.colorHexCode.value = state.hex;
      }
    }

    if (shouldUpdate) {
      updateCanvas();
    }
  }

  function updateRgbValue(code: string, value: number) {
    if (!validateRgbValue(value)) {
      return false;
    }

    updateState({ [code]: value });
    updateColor();
  }

  function updateHexValue(value: string) {
    if (!validateHexValue(value)) {
      return false;
    }

    updateState({ hex: value });
    updateColor();
  }

  function updateColor() {
    if (state.color === "transparent") {
      state.colorSpan &&
        state.colorSpan.classList.add("transparent-background");
    } else {
      if (state.colorSpan) {
        state.colorSpan.classList.remove("transparent-background");
        state.colorSpan.style.backgroundColor = state.color;
      }
    }
  }

  function updateSwatchSelector() {
    if (state.swatchX >= 0 && state.swatchSelector) {
      state.swatchSelector.style.left = `${state.swatchX - 2}px`;
    }
  }

  function updateColorSelector() {
    if (state.canvasX >= 0 && state.canvasY >= 0 && state.colorSelector) {
      state.colorSelector.style.left = `${state.canvasX - 5}px`;
      state.colorSelector.style.top = `${state.canvasY - 5}px`;
    }
  }

  function onColorHexChange(e: Event) {
    const target = e.target as HTMLInputElement;
    updateHexValue(target && target.value);
  }

  function onColorRgbChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const code = target.id.split("-")[1];
    const value = +target.value;

    if (!validateRgbValue(value)) {
      return false;
    }

    updateRgbValue(code, value);
  }

  function toggleColorCode() {
    state.isCodeHex = !state.isCodeHex;

    if (state.colorCodeHexWrapper && state.colorRgbWrapper) {
      if (state.isCodeHex) {
        state.colorCodeHexWrapper.style.display = "flex";
        state.colorRgbWrapper.style.display = "none";
      } else {
        state.colorCodeHexWrapper.style.display = "none";
        state.colorRgbWrapper.style.display = "flex";
      }
    }
  }

  function createNewColor(color: string) {
    const colorDiv = _create(
      { el: "div", className: ["color"] },
      state.historyWrapper
    );

    if (color === "transparent") {
      colorDiv.classList.add("transparent-background");
      colorDiv.setAttribute("data-background", "transparent");
    } else {
      colorDiv.style.backgroundColor = color;
      colorDiv.setAttribute("data-background", color);
    }

    colorDiv.addEventListener("click", onColorDivClick);
  }

  function onColorDivClick(e: MouseEvent) {
    const target = e.target as HTMLElement;

    if (target.dataset && target.dataset.background) {
      state.color = target.dataset.background;
      updateColor();
    }
  }

  function onTransparentClick() {
    state.color = "transparent";
    updateColor();
  }

  function openPicker(posObj?: PositionType, config?: PositionConfigType) {
    updateColor();

    if (state.el) {
      const { width, height } = getHiddenElementDimensions(state.el);
      state.pickerWidth = width;
      state.pickerHeight = height;

      if (posObj) {
        state.el.style.left = `${posObj.left}px`;
        state.el.style.top = `${posObj.top}px`;
      } else if (config) {
        const res = findPositionOfElement(config);
        if (typeof res === "object") {
          const { left, top } = res;
          state.el.style.left = `${left}px`;
          state.el.style.top = `${top}px`;
        } else {
          console.error("COLOR PICKER CANNOT FIT ON SCREEN!!!!");
        }
      } else {
        state.el.style.left = `0px`;
        state.el.style.top = `0px`;
      }

      state.el.style.display = "flex";
    }
  }

  function findPositionOfElement(
    config: PositionConfigType
  ): PositionType | boolean {
    if (!state.el) {
      return { top: 0, left: 0 };
    }

    const { el, position } = config;
    const { innerWidth, innerHeight } = window;
    const { x, y, width, height } = el.getBoundingClientRect();
    const { pickerWidth, pickerHeight } = state;

    const res = validatePosition(
      x,
      y,
      width,
      height,
      pickerWidth,
      pickerHeight,
      innerWidth,
      innerHeight,
      position
    );

    if (typeof res === "object") {
      return { top: res.top, left: res.left };
    } else {
      return false;
    }
  }

  function closePicker() {
    if (state.el) {
      state.el.style.display = "none";
      if (state.historyArr.indexOf(state.color) === -1) {
        state.historyArr.push(state.color);
        createNewColor(state.color);
      }

      return state.callback(state.color);
    }
  }

  function onClosePicker() {
    closePicker();
  }

  function repaintCanvas(r: number, g: number, b: number) {
    // console.log("REPAINT CANVAS::::", r, g, b, canvas.width, canvas.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const { h } = rgbToHsl(r, g, b);
    const col = 360;
    const row = 180;
    let lMax = 100,
      lMin = 50;
    let decrementMin, decrementMax;

    state.colorArr = [];

    for (let i = 0; i <= row; i++) {
      state.colorArr[i] = [];
      for (let j = 0; j <= col; j++) {
        let newS;
        if (i === 0) {
          newS = 100;
        } else {
          newS = Math.ceil(map(j, 0, col, 0, 100));
        }

        let newH = lerp(h, 0, 360);

        let newL = Math.ceil(map(j, 0, col, lMin, lMax));

        newL = lMax + lMin - newL;

        state.colorArr[i].push({ h: newH, s: newS, l: newL });

        ctx.fillStyle = `hsl(${newH}, ${newS}%, ${newL}%)`;
        ctx.fillRect(j, i, 1, 1);
      }

      decrementMax = Math.ceil(map(i, 0, row, 0, 100));
      decrementMin = Math.ceil(map(i, 0, row, 0, 50));
      lMin = 50 - decrementMin;
      lMax = 100 - decrementMax;
    }

    updateColorSelector();
  }

  function paintSwatchCanvas() {
    for (let i = 0; i <= 360; i++) {
      let offsetX = i * 0.5;
      const hsl = `hsl(${i}, 100%, 50%)`;
      swatchCtx.fillStyle = hsl;
      swatchCtx.fillRect(offsetX, 0, 2, SWATCH_HEIGHT);
      state.swatchArr.push({ x: offsetX, hsl: [i, 100, 50] });
    }
  }

  createColorPicker();

  return {
    openPicker,
    state,
  };
}
