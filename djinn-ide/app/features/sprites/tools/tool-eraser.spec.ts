import { describe, it, expect } from "bun:test";
import { draw, buildSprite } from "./test-helpers";
import { eraser } from "./tool-eraser";

const FILL = Array(8).fill("ffffffff");

describe("Eraser tool", () => {
  it("Erases a single pixel, regardless of the active color", () => {
    expect(draw(eraser, 0x0f, [{ x: 2, y: 3 }], buildSprite(FILL))).toEqual([
      "ffffffff",
      "ffffffff",
      "ffffffff",
      "ff0fffff",
      "ffffffff",
      "ffffffff",
      "ffffffff",
      "ffffffff",
    ]);
  });
});
