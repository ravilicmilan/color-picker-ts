import type { Properties } from "csstype";
import type {
  El,
  RGB,
  HSLObject,
  ElementDimensions,
  PositionType,
  TargetPosition,
} from "./types";

export function _id(id: string) {
  return document.getElementById(id);
}

export function _create(obj: El, parentEl: HTMLElement | null): HTMLElement {
  const el = document.createElement(obj.el);

  if (obj.id) {
    el.id = obj.id;
  } else {
    // Type guard check
    const id = Date.now();
    el.id = `${obj.el}-${id}`;
  }

  if (obj.className) {
    if (Array.isArray(obj.className)) {
      obj.className.forEach((c) => {
        el.classList.add(c);
      });
    } else {
      if (obj.className && typeof obj.className === "string") {
        el.classList.add(obj.className);
      }
    }
  }

  if (obj.data && Object.keys(obj.data).length > 0) {
    Object.keys(obj.data).forEach((key) => {
      const value = String(obj.data?.[key]);
      el.setAttribute(`data-${key}`, value);
    });
  }

  switch (obj.el) {
    case "canvas": {
      const canvasEl = el as HTMLCanvasElement;
      if ("height" in obj && obj.height) canvasEl.height = obj.height;
      if ("width" in obj && obj.width) canvasEl.width = obj.width;
      break;
    }
    case "input": {
      // Inside this block, obj is guaranteed to have `type`, `value`, and `placeholder`
      const inputEl = el as HTMLInputElement; // Cast the generic `el` to a more specific type
      if (obj.type) inputEl.type = obj.type;
      if (obj.value) inputEl.value = obj.value;
      if (obj.placeholder) inputEl.placeholder = obj.placeholder;
      break;
    }
    case "div":
    case "span":
    case "button": {
      // Inside this block, obj is guaranteed to have `innerHTML`
      if (obj.innerHTML) {
        el.innerHTML = obj.innerHTML;
      }

      break;
    }
    default: {
      // This case handles elements with a general `el: string` type
      if ("innerHTML" in obj && obj.innerHTML) {
        el.innerHTML = obj.innerHTML;
      }
      if ("value" in obj && obj.value) {
        (el as any).value = obj.value; // Use `any` for untyped elements if necessary
      }
      if ("placeholder" in obj && obj.placeholder) {
        el.setAttribute("placeholder", obj.placeholder);
      }
      break;
    }
  }

  if (obj.styles) {
    _applyStyles(el, obj.styles);
  }

  if (parentEl !== null) {
    parentEl.appendChild(el);
  }

  return el;
}

export function _applyStyles(el: HTMLElement, styles: Properties) {
  if (Object.keys(styles).length > 0) {
    Object.assign(el.style, styles);
  }
}

export function norm(value: number, min: number, max: number): number {
  return (value - min) / (max - min);
}

export function lerp(norm: number, min: number, max: number): number {
  return (max - min) * norm + min;
}

export function map(
  value: number,
  sourceMin: number,
  sourceMax: number,
  destMin: number,
  destMax: number
): number {
  return lerp(norm(value, sourceMin, sourceMax), destMin, destMax);
}

export function intToHex(value: number): string {
  if (value === null || value === undefined || isNaN(value)) {
    return "00";
  }

  const hex = value.toString(16);
  return hex.length > 1 ? hex : "0" + hex;
}

export function hexToInt(value: string): RGB | undefined {
  const str = value.replace("#", "");
  let r, g, b;

  if (str.length === 3) {
    r = parseInt(str[0] + str[0], 16);
    g = parseInt(str[1] + str[1], 16);
    b = parseInt(str[2] + str[2], 16);
  } else if (str.length === 6) {
    r = parseInt(str.slice(0, 2), 16);
    g = parseInt(str.slice(2, 4), 16);
    b = parseInt(str.slice(4, 6), 16);
  }

  if (r && g && b) {
    return { r, g, b };
  }
}

export function validateRgbValue(value: number): boolean {
  return typeof value === "number" && value >= 0 && value <= 255;
}

export function validateHexValue(value: string): boolean {
  let min, max;
  const val = value.replace("#", "");
  const validChars = "0123456789abcdef";
  let isValid = true;

  for (let i = 0; i < val.length; i++) {
    if (validChars.indexOf(val[i]) === -1) {
      isValid = false;
      break;
    }
  }

  if (!isValid) {
    return false;
  }

  if (value.indexOf("#") === 0) {
    min = 4;
    max = 7;
  } else {
    min = 3;
    max = 6;
  }

  return (
    (typeof value === "string" && value.length === min) || value.length === max
  );
}

/**
 * Converts an RGB color value to HSL.
 * Conversion formula
 * adapted from http://en.wikipedia.org/wiki/HSL_and_HSV
 * Assumes r, g, and b are contained in the set [0, 255] and
 * returns h, s, and l in the set [0, 1].
 *
 * @param   Number  r       The red color value
 * @param   Number  g       The green color value
 * @param   Number  b       The blue color value
 * @return  Array           The HSL representation [h, s, l]
 */
export function rgbToHsl(
  r: number,
  g: number,
  b: number,
  isLerp = false
): HSLObject {
  r /= 255;
  g /= 255;
  b /= 255;

  let max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s,
    l = (max + min) / 2;

  if (max == min) {
    h = s = 0; // achromatic
  } else {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }

    h /= 6;
  }
  if (isLerp) {
    const newH = Math.floor(lerp(h, 0, 360));
    const newS = Math.floor(lerp(s, 0, 100));
    const newL = Math.floor(lerp(l, 0, 100));
    return { h: newH, s: newS, l: newL };
  } else {
    return { h, s, l };
  }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360; // Normalize hue to 0-1
  s /= 100; // Normalize saturation to 0-1
  l /= 100; // Normalize lightness to 0-1

  let r, g, b;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    let q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    let p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export function checkLeftPosition(
  x: number,
  elementWidth: number,
  containerWidth: number
): number {
  let left;

  if (x < containerWidth) {
    left = x + elementWidth;
  } else {
    left = x - containerWidth;
  }

  return left;
}

export function checkTopPosition(
  y: number,
  elementHeight: number,
  containerHeight: number
): number {
  let top;

  if (y < containerHeight) {
    top = y + elementHeight;
  } else {
    top = y - containerHeight;
  }

  return top;
}

export function checkRightPosition(
  x: number,
  elementWidth: number,
  containerWidth: number,
  windowWidth: number
): number {
  let left;

  if (x + elementWidth + containerWidth > windowWidth) {
    left = windowWidth - containerWidth;
  } else {
    left = x + elementWidth;
  }

  return left;
}

export function checkBottomPosition(
  y: number,
  elementHeight: number,
  containerHeight: number,
  windowHeight: number
): number {
  let top;

  if (y + elementHeight + containerHeight > windowHeight) {
    top = y - containerHeight;
  } else {
    top = y + elementHeight;
  }

  return top;
}

export function getHiddenElementDimensions(
  element: HTMLElement
): ElementDimensions {
  const originalDisplay = element.style.display;
  const originalVisibility = element.style.visibility;

  // Temporarily make the element visible but hidden from view
  element.style.display = "flex";
  element.style.visibility = "hidden";

  // Get dimensions
  const width = element.offsetWidth;
  const height = element.offsetHeight;

  // Restore original styles
  element.style.display = originalDisplay;
  element.style.visibility = originalVisibility;

  return { width, height };
}

export function checkElementPosition(
  x: number,
  y: number,
  elementWidth: number,
  elementHeight: number,
  containerWidth: number,
  containerHeight: number,
  windowWidth: number,
  windowHeight: number
): PositionType | boolean {
  const halfHorizontal = windowWidth * 0.5;
  const halfVertical = windowHeight * 0.5;
  let left, top;

  if (halfHorizontal < containerWidth && halfVertical < containerHeight) {
    console.log("ELEMENT CANNOT FIT ON SCREEN");
    return false;
  }

  if (x > halfHorizontal && y > halfVertical) {
    // element is bottom right
    // console.log("BOTTOM RIGHT!");
    left = checkLeftPosition(x, elementWidth, containerWidth);
    top = checkTopPosition(y, elementHeight, containerHeight);
  } else if (x > halfHorizontal && y < halfVertical) {
    // element is top right
    // console.log("TOP RIGHT!");
    left = checkLeftPosition(x, elementWidth, containerWidth);
    top = checkBottomPosition(y, elementHeight, containerHeight, windowHeight);
  } else if (x < halfHorizontal && y > halfVertical) {
    // element is bottom left
    // console.log("BOTTOM LEFT!");
    left = checkRightPosition(x, elementWidth, containerWidth, windowWidth);
    top = checkTopPosition(y, elementHeight, containerHeight);
  } else {
    // element is top left
    // console.log("TOP LEFT!");
    left = checkRightPosition(x, elementWidth, containerWidth, windowWidth);
    top = checkBottomPosition(y, elementHeight, containerHeight, windowHeight);
  }

  return { top, left };
}

export function validatePosition(
  x: number,
  y: number,
  elementWidth: number,
  elementHeight: number,
  containerWidth: number,
  containerHeight: number,
  windowWidth: number,
  windowHeight: number,
  position: TargetPosition
): PositionType | boolean {
  const halfHorizontal = windowWidth * 0.5;
  const halfVertical = windowHeight * 0.5;
  let canFitLeft: boolean, canFitTop: boolean;
  let top: number, left: number;

  if (halfHorizontal < containerWidth && halfVertical < containerHeight) {
    return false;
  }

  const topHalf = containerHeight * 0.5 + elementHeight * 0.5;
  const bottomHalf = y + containerHeight * 0.5 + elementHeight * 0.5;
  const leftHalf = containerWidth * 0.5 + elementWidth * 0.5;
  const rightHalf = x + containerWidth * 0.5 + elementWidth * 0.5;

  switch (position) {
    case "top-left":
      canFitLeft = x > containerWidth;
      canFitTop = y > containerHeight;
      if (canFitLeft) {
        left = x - containerWidth;
      } else {
        left = checkRightPosition(x, elementWidth, containerWidth, windowWidth);
      }
      if (canFitTop) {
        top = y - containerHeight;
      } else {
        top = checkBottomPosition(
          y,
          elementHeight,
          containerHeight,
          windowHeight
        );
      }

      break;
    case "top-right":
      canFitLeft = x + elementWidth + containerWidth < windowWidth;
      canFitTop = y > containerHeight;
      if (canFitLeft) {
        left = x + elementWidth;
      } else {
        left = checkLeftPosition(x, elementWidth, containerWidth);
      }

      if (canFitTop) {
        top = y - containerHeight;
      } else {
        top = checkBottomPosition(
          y,
          elementHeight,
          containerHeight,
          windowHeight
        );
      }

      break;
    case "bottom-left":
      canFitLeft = x > containerWidth;
      canFitTop = y + elementHeight + containerHeight < windowHeight;
      if (canFitLeft) {
        left = x - containerWidth;
      } else {
        left = checkRightPosition(x, elementWidth, containerWidth, windowWidth);
      }
      if (canFitTop) {
        top = y + elementHeight;
      } else {
        top = checkTopPosition(y, elementHeight, containerHeight);
      }

      break;
    case "bottom-right":
      canFitLeft = x + elementWidth + containerWidth < windowWidth;
      canFitTop = y + elementHeight + containerHeight < windowHeight;
      if (canFitLeft) {
        left = x + elementWidth;
      } else {
        left = checkLeftPosition(x, elementWidth, containerWidth);
      }
      if (canFitTop) {
        top = y + elementHeight;
      } else {
        top = checkTopPosition(y, elementHeight, containerHeight);
      }

      break;
    case "top":
      canFitLeft =
        x > leftHalf && x < rightHalf && leftHalf > 0 && rightHalf < innerWidth;
      canFitTop = y > containerHeight;

      if (canFitLeft) {
        left = x - containerWidth * 0.5 + elementWidth * 0.5;
      } else {
        return false;
      }

      if (canFitTop) {
        top = y - containerHeight;
      } else {
        top = checkBottomPosition(
          y,
          elementHeight,
          containerHeight,
          windowHeight
        );
      }

      break;
    case "left":
      canFitLeft = x > containerWidth;
      canFitTop =
        y > topHalf &&
        y < bottomHalf &&
        bottomHalf < innerHeight &&
        topHalf > 0;

      if (canFitLeft) {
        left = x - containerWidth;
      } else {
        left = checkRightPosition(x, elementWidth, containerWidth, windowWidth);
      }
      if (canFitTop) {
        top = y - containerHeight * 0.5 + elementHeight * 0.5;
      } else {
        return false;
      }

      break;
    case "right":
      canFitLeft = x + elementWidth + containerWidth < windowWidth;
      canFitTop =
        y > topHalf &&
        y < bottomHalf &&
        bottomHalf < innerHeight &&
        topHalf > 0;

      if (canFitLeft) {
        left = x + elementWidth;
      } else {
        left = checkLeftPosition(x, elementWidth, containerWidth);
      }

      if (canFitTop) {
        top = y - containerHeight * 0.5 + elementHeight * 0.5;
      } else {
        return false;
      }

      break;
    case "bottom":
      canFitLeft =
        x > leftHalf && x < rightHalf && leftHalf > 0 && rightHalf < innerWidth;
      canFitTop = y + elementHeight + containerHeight < windowHeight;
      if (canFitLeft) {
        left = x - containerWidth * 0.5 + elementWidth * 0.5;
      } else {
        return false;
      }

      if (canFitTop) {
        top = y + elementHeight;
      } else {
        top = checkTopPosition(y, elementHeight, containerHeight);
      }

      break;
  }

  return { left, top };
}
