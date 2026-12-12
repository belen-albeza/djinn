import { useState, useRef } from "react";
import { PencilIcon, EraserIcon } from "@phosphor-icons/react";
import ToggleGroup, { ToggleGroupItem } from "~/ui/toggle-group";

import { useProjectStore } from "~/features/base/project.store";
import { useSpriteEditorStore } from "./sprite-editor.store";

import { Palette } from "./palette";
import SpriteBankViewer from "./sprite-bank";
import { useDrawing } from "./use-drawing";
import { spriteRect, useSpriteSheetView, type Rect } from "./spritesheet";
import type { DrawingTool } from "./tools";

export function Toolbar() {
  const { tool, setTool } = useSpriteEditorStore();
  return (
    <section className="h-min">
      <ToggleGroup<DrawingTool> value={tool} onChange={setTool}>
        <ToggleGroupItem value="pencil" icon={PencilIcon} aria-label="Pencil" />
        <ToggleGroupItem value="eraser" icon={EraserIcon} aria-label="Eraser" />
      </ToggleGroup>
    </section>
  );
}

export function DrawingArea({ rect }: { rect: Rect }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useSpriteSheetView(canvasRef, rect);
  const drawingHandlers = useDrawing(rect);

  return (
    <canvas
      className="bg-black w-sprite-canvas h-sprite-canvas pixelated cursor-crosshair"
      width={rect.width}
      height={rect.height}
      ref={canvasRef}
      {...drawingHandlers}
    ></canvas>
  );
}

export default function SpriteEditor() {
  const [selectedSprite, setSelectedSprite] = useState<number>(0);

  const palette = useProjectStore.getState().palette;

  return (
    <article
      data-testid="sprite-editor"
      className={"grid grid-rows-[auto_auto] h-min gap-2 m-2"}
    >
      <section className="grid grid-cols-[auto_auto_auto] gap-2 max-w-fit">
        <Toolbar />
        <DrawingArea rect={spriteRect(selectedSprite, 1, 1)} />
        <Palette colors={palette} />
      </section>
      <section className="grid gap-2 max-w-fit ml-15">
        <SpriteBankViewer onSpriteSelectionChange={setSelectedSprite} />
      </section>
    </article>
  );
}
