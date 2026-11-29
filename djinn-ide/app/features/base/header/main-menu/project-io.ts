import slugify from "slugify";
import { z } from "zod";
import {
  toProjectSnapshot,
  useProjectStore,
  projectSchema,
} from "~/features/base/project.store";
import { emptyMemory, memoryCodec } from "~/features/base/project-memory";
import {
  saveFileToDisk,
  pickFileFromDisk,
  type SaveFile,
  type PickFile,
} from "./project-io-ports";

// On-disk shape: memory is stored as hex rows; files without it load as empty.
const projectFileSchema = projectSchema.extend({
  memory: memoryCodec.default(emptyMemory),
});

export function downloadProject(save: SaveFile = saveFileToDisk) {
  const project = toProjectSnapshot(useProjectStore.getState());
  // build a JSON blob to download, with one memory row per line
  const json = JSON.stringify(z.encode(projectFileSchema, project), null, 2);
  const blob = new Blob([json], { type: "application/json" });

  // Build a filename from the project title, discarding special characters.
  // If the title is empty, use "djinn" as the default.
  const filename = `${slugify(project.title, { lower: true, strict: true }) || "djinn"}.json`;

  save(filename, blob);
}

export async function loadProject(
  pick: PickFile = pickFileFromDisk,
): Promise<"success" | "cancelled" | "error"> {
  try {
    const data = await pick();
    if (!data) {
      return "cancelled";
    }
    const rawJson = JSON.parse(data);
    const result = projectFileSchema.safeParse(rawJson);
    if (!result.success) {
      return "error";
    }

    useProjectStore.getState().setProject(result.data);
    return "success";
  } catch (error) {
    console.error("Invalid file", error);
    return "error";
  }
}
