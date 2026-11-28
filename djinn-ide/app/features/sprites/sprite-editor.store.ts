import { create } from "zustand";

interface SpriteEditorStore {
  selectedColor: number; // 0x0..=0xf
  setSelectedColor(color: number): void;
}

export const useSpriteEditorStore = create<SpriteEditorStore>((set) => ({
  selectedColor: 0,
  setSelectedColor: (color) => set({ selectedColor: color }),
}));
