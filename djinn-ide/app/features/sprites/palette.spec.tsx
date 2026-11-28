import { it, expect, describe } from "bun:test";
import { render, getByRole, fireEvent } from "@testing-library/react";

import { useSpriteEditorStore } from "./sprite-editor.store";
import {
  type Palette as PaletteType,
  useProjectStore,
  defaultPalette,
} from "~/features/base/project.store";

import { Palette } from "./palette";

function anyPalette(): PaletteType {
  return [...defaultPalette];
}

function anyPaletteWithColor(idx: number, color: number): PaletteType {
  const palette = anyPalette();
  palette[idx] = color;
  return palette;
}

describe("Palette", () => {
  it("Renders the palette", async () => {
    const palette = anyPalette();
    useProjectStore.setState({ palette });

    const { container } = render(<Palette colors={palette} />);
    for (const color of palette) {
      expect(
        getByRole(container, "gridcell", {
          name: `Color #${color.toString(16).padStart(6, "0")}`,
        }),
      ).toBeVisible();
    }
  });

  it("Starts with the default color selected", async () => {
    const palette = anyPaletteWithColor(0, 0xff0000);
    useSpriteEditorStore.setState({ selectedColor: 0 });
    const { container } = render(<Palette colors={palette} />);

    expect(
      getByRole(container, "gridcell", { name: "Color #ff0000" }),
    ).toHaveAttribute("aria-current", "true");
  });

  it("Selects a color when clicked", async () => {
    const palette = anyPaletteWithColor(1, 0xff0000);
    useSpriteEditorStore.setState({ selectedColor: 0 });
    const { container } = render(<Palette colors={palette} />);

    const color = getByRole(container, "gridcell", { name: "Color #ff0000" });
    fireEvent.click(color);

    expect(color).toHaveAttribute("aria-current", "true");
    expect(useSpriteEditorStore.getState().selectedColor).toBe(1);
  });
});
