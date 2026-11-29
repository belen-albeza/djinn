import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import {
  emptyMemory,
  encodeMemory,
  memoryCodec,
  memorySchema,
} from "./project-memory";

type TupleOf<
  T,
  N extends number,
  Acc extends T[] = [],
> = Acc["length"] extends N ? Acc : TupleOf<T, N, [...Acc, T]>;

export type Palette = TupleOf<number, 16>;

export const projectSchema = z.object({
  title: z.string(),
  sourceCode: z.string(),
  palette: z.custom<Palette>(
    (val): val is Palette =>
      Array.isArray(val) &&
      val.length === 16 &&
      val.every((n) => typeof n === "number"),
  ),
  memory: memorySchema,
});

export type ProjectSnapshot = z.infer<typeof projectSchema>;

export const defaultPalette: Palette = [
  0x000000, 0x1d2b53, 0x7e2553, 0x008751, 0xab5236, 0x5f574f, 0xc2c3c7,
  0xfff1e8, 0xff004d, 0xffa300, 0xffec27, 0x00e436, 0x29adff, 0x83769c,
  0xff77a8, 0xffccaa,
];

export const defaultProject: ProjectSnapshot = {
  title: "",
  sourceCode: "",
  palette: defaultPalette,
  memory: emptyMemory(),
};

interface ProjectStore extends ProjectSnapshot {
  setProject: (project: ProjectSnapshot) => void;
  setTitle: (title: string) => void;
  setSourceCode: (source: string) => void;
  setMemory: (memory: Uint8Array) => void;
  reset: () => void;
}

export function toProjectSnapshot(state: ProjectStore): ProjectSnapshot {
  return projectSchema.parse(state);
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set) => ({
      ...defaultProject,
      reset: () => set(defaultProject),
      setProject: (project) => set({ ...defaultProject, ...project }),
      setTitle: (title) => set({ title }),
      setSourceCode: (source) => set({ sourceCode: source }),
      setMemory: (memory: Uint8Array) => set({ memory }),
    }),
    {
      name: "project",
      partialize: toProjectSnapshot,
      storage: createJSONStorage(() => localStorage, {
        replacer: (key, value) =>
          key === "memory" && value instanceof Uint8Array
            ? encodeMemory(value)
            : value,
        reviver: (key, value) => {
          if (key !== "memory") return value;
          const result = z.safeDecode(memoryCodec, value as string[]);
          return result.success ? result.data : emptyMemory();
        },
      }),
    },
  ),
);
