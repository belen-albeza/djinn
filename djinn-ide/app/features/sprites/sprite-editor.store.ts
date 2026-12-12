import { create } from "zustand";
import type { DrawingTool } from "./tools";

interface SpriteEditorStore {
  selectedColor: number; // 0x0..=0xf
  setSelectedColor(color: number): void;
  tool: DrawingTool;
  setTool(tool: DrawingTool): void;
}

export const useSpriteEditorStore = create<SpriteEditorStore>((set) => ({
  selectedColor: 0,
  setSelectedColor: (color) => set({ selectedColor: color }),
  tool: "pencil",
  setTool: (tool) => set({ tool }),
}));
