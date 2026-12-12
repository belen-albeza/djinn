import { pencil } from "./tool-pencil";
import type { Tool } from "./types";

export const TOOLS = { pencil } satisfies Record<string, Tool>;
export type DrawingTool = keyof typeof TOOLS;

export { createSurface } from "./utils";
