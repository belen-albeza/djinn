import { pencil } from "./tool-pencil";
import { eraser } from "./tool-eraser";
import type { Tool } from "./types";
import type { Shortcut } from "~/features/base/shortcuts";
import { useSpriteEditorStore } from "../sprite-editor.store";

export const TOOLS = { pencil, eraser } satisfies Record<string, Tool>;
export type DrawingTool = keyof typeof TOOLS;

export { createSurface } from "./utils";

export const DRAWING_TOOLS_SHORTCUTS: Shortcut[] = Object.entries(TOOLS).map(
  ([id, tool]) => ({
    key: tool.shortcut,
    run: () => useSpriteEditorStore.getState().setTool(id as DrawingTool),
  }),
);
