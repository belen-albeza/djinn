import { useEffect, type RefObject } from "react";
import { SHEET_WIDTH } from "~/features/base/project-memory";
import { useProjectStore, type Palette } from "~/features/base/project.store";

export const CELL_SIZE = 8;
export const CELLS_PER_ROW = SHEET_WIDTH / CELL_SIZE; // 16 8x8 cells per row

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Pixel rect of a sprite which can be of size cols x rows.
// This is clipped to the sheet edges.
// TODO: maybe I want to roll instead of clipping?
export function spriteRect(sprite: number, cols = 1, rows = 1): Rect {
  const x = (sprite % CELLS_PER_ROW) * CELL_SIZE;
  const y = Math.floor(sprite / CELLS_PER_ROW) * CELL_SIZE;
  return {
    x,
    y,
    width: Math.min(cols * CELL_SIZE, SHEET_WIDTH - x),
    height: Math.min(rows * CELL_SIZE, SHEET_WIDTH - y),
  };
}

// `ImageData` is ARGB (little-endian), so each pixel is 0xAABBGGRR.
function toABGR(palette: Palette): Uint32Array {
  return Uint32Array.from(
    palette,
    (rgb) =>
      0xff000000 | ((rgb & 0xff) << 16) | (rgb & 0xff00) | ((rgb >> 16) & 0xff),
  );
}

// This is a singleton that renders the spritesheet of the ROM into an offscreen
// canvas. This is modified when the user draws on the spritesheet. Views of this
// (i.e. the drawing area of the sprite editor, the sprite bank viewer,etc.) just
// copy regions of this offscreen canvas.
class SpriteSheet {
  readonly canvas = new OffscreenCanvas(SHEET_WIDTH, SHEET_WIDTH);
  private readonly ctx = this.canvas.getContext("2d");
  private readonly image = new ImageData(SHEET_WIDTH, SHEET_WIDTH);
  private readonly pixels = new Uint32Array(this.image.data.buffer);
  private readonly listeners = new Set<() => void>();

  render(memory: Uint8Array, palette: Palette) {
    const colors = toABGR(palette);
    for (let i = 0; i < this.pixels.length; i++) {
      this.pixels[i] = colors[memory[i] & 0x0f];
    }
    this.ctx?.putImageData(this.image, 0, 0);
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

let sheet: SpriteSheet | undefined;

// Returns the singleton SpriteSheet instance
export function getSpriteSheet(): SpriteSheet {
  if (sheet) return sheet;

  const instance = new SpriteSheet();
  const { memory, palette } = useProjectStore.getState();
  instance.render(memory, palette);
  useProjectStore.subscribe((state, prev) => {
    if (state.memory !== prev.memory || state.palette !== prev.palette) {
      instance.render(state.memory, state.palette);
    }
  });

  sheet = instance;
  return instance;
}

// Keeps a rect view of the spritesheet canvas, redrawing without React.
export function useSpriteSheetView(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  rect: Rect,
) {
  const { x, y, width, height } = rect;

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const sheet = getSpriteSheet();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(sheet.canvas, x, y, width, height, 0, 0, width, height);
    };

    draw();
    return sheet.subscribe(draw);
  }, [canvasRef, x, y, width, height]);
}
