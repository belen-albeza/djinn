import type { Point } from "./types";
import { SHEET_WIDTH } from "~/features/base/project-memory";
import type { Surface } from "./types";
import type { Rect } from "../spritesheet";

// Plots a bresemham line, both ends inclusive
// https://en.wikipedia.org/wiki/Bresenham%27s_line_algorithm#All_cases
export function line(
  from: Point,
  to: Point,
  plot: (x: number, y: number) => void,
) {
  const dx = Math.abs(to.x - from.x);
  const sx = from.x < to.x ? 1 : -1;
  const dy = -Math.abs(to.y - from.y);
  const sy = from.y < to.y ? 1 : -1;
  let err = dx + dy;

  let { x, y } = from;
  while (true) {
    plot(x, y);
    if (x === to.x && y === to.y) break;
    const err2 = 2 * err;
    if (err2 >= dy) {
      err += dy;
      x += sx;
    }
    if (err2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

export function createSurface(memory: Uint8Array, rect: Rect): Surface {
  const isInside = (x: number, y: number) => {
    return x >= 0 && x < rect.width && y >= 0 && y < rect.height;
  };

  const idx = (x: number, y: number) => {
    return (rect.y + y) * SHEET_WIDTH + (rect.x + x);
  };

  return {
    width: rect.width,
    height: rect.height,
    getPixel: (x, y) => {
      return isInside(x, y) ? memory[idx(x, y)] : 0;
    },
    setPixel(x, y, color) {
      if (isInside(x, y)) {
        memory[idx(x, y)] = color;
      }
    },
  };
}
