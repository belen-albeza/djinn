import { pencil } from "./tool-pencil";
import { eraser } from "./tool-eraser";
import type { Tool } from "./types";

export const TOOLS = { pencil, eraser } satisfies Record<string, Tool>;
export type DrawingTool = keyof typeof TOOLS;

export { createSurface } from "./utils";
