import type { Point, Tool, Surface } from "./types";

interface Sprite extends Surface {
  data: () => string[];
}

export function buildSprite(
  rows: string[] = Array(8).fill("00000000"),
): Sprite {
  // parse string rows to 2d array of indexed pixels (0..0xf)
  const pixels = rows.map((r) => [...r].map((c) => parseInt(c, 16)));
  // create a surface from the pixels
  return {
    width: 8,
    height: 8,
    getPixel: (x, y) => {
      return pixels[y]?.[x] ?? 0;
    },
    setPixel: (x, y, color) => {
      if (pixels[y]?.[x] !== undefined) {
        pixels[y][x] = color;
      }
    },
    data: () => pixels.map((r) => r.map((c) => c.toString(16)).join("")),
  };
}

export function draw(
  tool: Tool,
  color: number,
  points: Point[],
  surface = buildSprite(),
) {
  const [start, ...rest] = points;
  const stroke = tool.begin({ surface, color }, start);
  rest.forEach((point) => {
    stroke.move(point);
  });

  return surface.data();
}
