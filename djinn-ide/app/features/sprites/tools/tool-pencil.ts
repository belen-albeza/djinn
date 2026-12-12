import { line } from "./utils";
import type { Tool } from "./types";

export const pencil: Tool = {
  begin: (ctx, from) => {
    let last = from;
    // immediately set the starting pixel
    ctx.surface.setPixel(from.x, from.y, ctx.color);
    return {
      move: (to) => {
        line(last, to, (x, y) => {
          ctx.surface.setPixel(x, y, ctx.color);
          // update the current pixel so it's used as the start of
          // the next move
          last = to;
        });
      },
    };
  },
  shortcut: "p",
};
