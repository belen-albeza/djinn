import { useRef } from "react";

import { useProjectStore } from "~/features/base/project.store";
import { getSpriteSheet, type Rect } from "./spritesheet";
import { useSpriteEditorStore } from "./sprite-editor.store";
import { createSurface, TOOLS } from "./tools";
import type { Point, Stroke } from "./tools/types";

// Converts a pointer event coords to pixel coords inside the Rect
function toRectXY(e: React.PointerEvent<HTMLCanvasElement>, rect: Rect): Point {
  const bbox = e.currentTarget.getBoundingClientRect();

  return {
    x: Math.floor(((e.clientX - bbox.x) * rect.width) / bbox.width),
    y: Math.floor(((e.clientY - bbox.y) * rect.height) / bbox.height),
  };
}

// This hook is used to draw on a sprite sheet.
// Instead of directly mutating the memory, it uses a surface object that can be used to draw on,
// which is committed to project memory when the gesture has ended.
export function useDrawing(rect: Rect) {
  const stroke = useRef<{ stroke: Stroke; draft: Uint8Array } | null>(null);
  const palette = useProjectStore.getState().palette;

  const preview = (draft: Uint8Array) => {
    return getSpriteSheet().render(draft, palette);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return; // only left mouse button
    // TODO: some tools might have dual behavior depending on left or right click
    e.currentTarget.setPointerCapture(e.pointerId);

    const { tool, selectedColor } = useSpriteEditorStore.getState();
    const draft = useProjectStore.getState().memory.slice(); // get a copy of the memory
    const surface = createSurface(draft, rect);

    stroke.current = {
      stroke: TOOLS[tool].begin(
        { surface, color: selectedColor },
        toRectXY(e, rect),
      ),
      draft,
    };

    preview(draft);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stroke.current) return;

    stroke.current.stroke.move(toRectXY(e, rect));
    preview(stroke.current.draft);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stroke.current) return;

    // commit the draft to the project memory
    useProjectStore.setState({ memory: stroke.current.draft });
    stroke.current = null;
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
  };
}
