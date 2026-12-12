import type { Tool } from "./types";
import { pencil } from "./tool-pencil";

export const eraser: Tool = {
  begin: (ctx, from) => pencil.begin({ ...ctx, color: 0 }, from),
  shortcut: "e",
};
