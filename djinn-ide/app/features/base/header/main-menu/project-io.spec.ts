import { it, expect, describe, beforeEach, spyOn } from "bun:test";
import { downloadProject, loadProject } from "./project-io";
import {
  type Palette,
  useProjectStore,
  defaultProject,
} from "~/features/base/project.store";
import {
  SHEET_WIDTH,
  emptyMemory,
  encodeMemory,
} from "~/features/base/project-memory";

function anyPalette(): Palette {
  return [...defaultProject.palette];
}

function anyMemory(): Uint8Array {
  const memory = emptyMemory();
  memory[0] = 0x0f;
  memory[SHEET_WIDTH + 1] = 0x0a;
  return memory;
}

beforeEach(() => {
  useProjectStore.getState().reset();
});

describe("downloadProject", () => {
  it("Downloads the current project as JSON", async () => {
    useProjectStore.getState().setProject({
      title: "Piñata: 🪅!",
      sourceCode: "; Hello, world!",
      palette: anyPalette(),
      memory: anyMemory(),
    });

    let saved: { filename: string; blob: Blob } | undefined;
    downloadProject((filename, blob) => {
      saved = { filename, blob };
    });

    expect(saved?.filename).toBe("pinata.json");
    expect(saved?.blob.type).toBe("application/json");
    expect(JSON.parse(await saved!.blob.text())).toEqual({
      title: "Piñata: 🪅!",
      sourceCode: "; Hello, world!",
      palette: anyPalette(),
      memory: encodeMemory(anyMemory()),
    });
  });

  it("Writes each memory row on its own line", async () => {
    useProjectStore.getState().setMemory(anyMemory());

    let saved: Blob | undefined;
    downloadProject((_, blob) => {
      saved = blob;
    });

    const [row0, row1] = encodeMemory(anyMemory());
    expect(await saved!.text()).toContain(`\n    "${row0}",\n    "${row1}",\n`);
  });
});

describe("loadProject", () => {
  it("Loads a chosen project into the store", async () => {
    const result = await loadProject(async () =>
      JSON.stringify({
        title: "Loaded",
        sourceCode: "; Hello, world!",
        palette: anyPalette(),
      }),
    );

    expect(result).toBe("success");
    expect(useProjectStore.getState().title).toBe("Loaded");
    expect(useProjectStore.getState().sourceCode).toBe("; Hello, world!");
    expect(useProjectStore.getState().palette).toEqual(anyPalette());
  });

  it("Decodes memory rows into the store", async () => {
    const result = await loadProject(async () =>
      JSON.stringify({
        title: "Loaded",
        sourceCode: "",
        palette: anyPalette(),
        memory: encodeMemory(anyMemory()),
      }),
    );

    expect(result).toBe("success");
    expect(useProjectStore.getState().memory).toEqual(anyMemory());
  });

  it("Loads empty memory for projects saved without it", async () => {
    useProjectStore.getState().setMemory(anyMemory());

    const result = await loadProject(async () =>
      JSON.stringify({ title: "Old", sourceCode: "", palette: anyPalette() }),
    );

    expect(result).toBe("success");
    expect(useProjectStore.getState().memory).toEqual(emptyMemory());
  });

  it("Reports an error for malformed memory rows", async () => {
    const rows = encodeMemory(emptyMemory());
    rows[3] = "xyz";

    const result = await loadProject(async () =>
      JSON.stringify({
        title: "Broken",
        sourceCode: "",
        palette: anyPalette(),
        memory: rows,
      }),
    );

    expect(result).toBe("error");
  });

  it("Reports an error for malformed project data", async () => {
    const result = await loadProject(async () =>
      JSON.stringify({ nope: true }),
    );
    expect(result).toBe("error");
  });

  it("Reports an error for invalid JSON", async () => {
    // silence console.error so test output is clean
    spyOn(console, "error").mockImplementation(() => {});
    const result = await loadProject(async () => "not json");
    expect(result).toBe("error");
  });

  it("Is cancelled when the user picks nothing", async () => {
    const result = await loadProject(async () => null);
    expect(result).toBe("cancelled");
  });
});
