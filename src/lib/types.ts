import type { Properties } from "csstype";

export type RGB = {
  r: number;
  g: number;
  b: number;
};

export type HSLArray = [number, number, number];
export type HSLObject = {
  h: number;
  s: number;
  l: number;
};

export type HSLType = {
  x: number;
  hsl: HSLArray;
};

export type BaseEl = {
  styles?: Properties;
  id?: string;
  className?: string | string[];
  data?: Record<string, string | number>;
};

export type PositionType = {
  top: number;
  left: number;
};

export type El =
  | ({ el: "canvas" } & BaseEl & { height?: number; width?: number })
  | ({ el: "input" } & BaseEl & {
        type?: string;
        value?: string;
        placeholder?: string;
      })
  | ({ el: string } & BaseEl & {
        innerHTML?: string;
        value?: string;
        type?: string;
        placeholder?: string;
      });

export type StateType = {
  color: string;
  historyArr: string[];
  el: HTMLElement | null;
  colorSpan: HTMLElement | null;
  historyWrapper: HTMLElement | null;
  callback: (color: string) => void;
  isCodeHex: boolean;
  r: number;
  g: number;
  b: number;
  hex: string;
  swatchArr: HSLType[];
  colorSelector: HTMLElement | null;
  swatchSelector: HTMLElement | null;
  canvasX: number;
  canvasY: number;
  colorCodeHexWrapper: HTMLElement | null;
  colorRgbWrapper: HTMLElement | null;
  rInput: HTMLInputElement | null;
  gInput: HTMLInputElement | null;
  bInput: HTMLInputElement | null;
  colorCode: HTMLInputElement | null;
  swatchX: number;
  colorHexCode: HTMLInputElement | null;
  colorArr: HSLObject[][];
  hsl: HSLArray;
  pickerWidth: number;
  pickerHeight: number;
};

export type PickerReturnType = {
  openPicker: (position?: PositionType, config?: PositionConfigType) => void;
  state: StateType;
};

export type TargetPosition =
  | "top"
  | "left"
  | "bottom"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";
export type PositionConfigType = {
  el: HTMLElement;
  position: TargetPosition;
};
export type ElementDimensions = {
  width: number;
  height: number;
};
