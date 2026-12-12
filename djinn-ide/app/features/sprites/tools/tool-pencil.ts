import { line } from "./utils";
import type { Tool } from "./types";

export const pencil: Tool = {
  begin: (ctx, from) => {
    return {
      move: (to) => {
        line(from, to, (x, y) => {
          ctx.surface.setPixel(x, y, ctx.color);
        });
      },
    };
  },
  shortcut: "p",
};
