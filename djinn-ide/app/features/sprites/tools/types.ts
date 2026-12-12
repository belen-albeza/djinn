export interface Point {
  x: number;
  y: number;
}

// A 2D surface of pixels the tool can operate on
export interface Surface {
  readonly width: number;
  readonly height: number;
  getPixel(x: number, y: number): number;
  setPixel(x: number, y: number, color: number): void;
}

export interface ToolContext {
  surface: Surface;
  color: number;
}

// A pointerdown -> pointerup gesture
export interface Stroke {
  move(to: Point): void;
}

export interface Tool {
  begin(ctx: ToolContext, from: Point): Stroke;
  shortcut: string;
}
