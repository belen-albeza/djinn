import { it, expect, describe, afterAll, beforeEach, test } from "bun:test";
import { render, getByTestId } from "@testing-library/react";
import { EditorView } from "@codemirror/view";
import { mockAsmLezer, restoreAsmLezer } from "#test/asm-lezer";
import { restoreDjinnDevWasm } from "#test/djinn-dev-wasm";
import {
  useProjectStore,
  type Palette,
  defaultProject,
  type ProjectSnapshot,
} from "~/features/base/project.store";
import { useStatusBarStore } from "~/features/base/status-bar/status.store";
import { emptyMemory } from "~/features/base/project-memory";

function anyPalette(): Palette {
  return [...defaultProject.palette];
}

function anyMemory(): Uint8Array {
  return emptyMemory();
}

await mockAsmLezer();

afterAll(() => {
  restoreDjinnDevWasm();
  restoreAsmLezer();
});

const { default: CodeEditor } = await import("./code-editor");

function anyProjectWithSourceCode(sourceCode: string): ProjectSnapshot {
  return {
    title: "Lorem",
    sourceCode,
    palette: anyPalette(),
    memory: anyMemory(),
  };
}

function replaceSourceCode(container: HTMLElement, sourceCode: string) {
  const codeMirrorView = EditorView.findFromDOM(
    getByTestId(container, "code-editor"),
  )!;
  codeMirrorView.dispatch({
    changes: {
      from: 0,
      to: codeMirrorView.state.doc.length,
      insert: sourceCode,
    },
  });
}

describe("CodeEditor", () => {
  beforeEach(() => {
    useStatusBarStore.getState().reset();
  });

  it("Renders the source code", async () => {
    useProjectStore.setState(anyProjectWithSourceCode("; Hello, world!"));
    const { container } = render(<CodeEditor />);

    const editor = getByTestId(container, "code-editor-content");
    expect(editor.textContent).toContain("; Hello, world!");
  });
});

test("Bug 146 - Save code on unmount", async () => {
  useProjectStore.setState(anyProjectWithSourceCode("; old"));
  const { container, unmount } = render(<CodeEditor />);

  replaceSourceCode(container, "; new");
  unmount();

  expect(useProjectStore.getState().sourceCode).toBe("; new");
  expect(useStatusBarStore.getState().savedTick).toBe(1);
});
