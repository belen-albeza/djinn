import { describe, it, expect } from "bun:test";
import { draw } from "./test-helpers";

import { pencil } from "./tool-pencil";

describe("Pencil tool", () => {
  it("Draws a single pixel", () => {
    expect(draw(pencil, 0x0f, [{ x: 2, y: 3 }])).toEqual([
      "00000000",
      "00000000",
      "00000000",
      "00f00000",
      "00000000",
      "00000000",
      "00000000",
      "00000000",
    ]);
  });

  it("Joins the previous point to the current one, so there are no sampling gaps", () => {
    expect(
      draw(pencil, 0x0f, [
        { x: 0, y: 0 },
        { x: 3, y: 0 },
        { x: 3, y: 3 },
      ]),
    ).toEqual([
      "ffff0000",
      "000f0000",
      "000f0000",
      "000f0000",
      "00000000",
      "00000000",
      "00000000",
      "00000000",
    ]);
  });

  it("Draws a line between two points", () => {
    expect(
      draw(pencil, 0x0f, [
        { x: 0, y: 0 },
        { x: 3, y: 3 },
      ]),
    ).toEqual([
      "f0000000",
      "0f000000",
      "00f00000",
      "000f0000",
      "00000000",
      "00000000",
      "00000000",
      "00000000",
    ]);
  });
});
