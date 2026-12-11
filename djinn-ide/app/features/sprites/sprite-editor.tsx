import { useState, useEffect, useRef, useMemo } from "react";
import { EyedropperIcon } from "@phosphor-icons/react";

import { useProjectStore } from "~/features/base/project.store";
import Button from "~/ui/button";
import { Palette } from "./palette";

import SpriteBankViewer from "./sprite-bank";
import { spriteRect, useSpriteSheetView, type Rect } from "./spritesheet";

export function Toolbar() {
  return (
    <section className="h-min">
      <Button icon={EyedropperIcon} iconSize={32} variant="ghost" />
    </section>
  );
}

export function DrawingArea({ rect }: { rect: Rect }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useSpriteSheetView(canvasRef, rect);

  return (
    <canvas
      className="bg-black w-sprite-canvas h-sprite-canvas pixelated"
      width={rect.width}
      height={rect.height}
      ref={canvasRef}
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
      <section className="grid gap-2 max-w-fit ml-10">
        <SpriteBankViewer onSpriteSelectionChange={setSelectedSprite} />
      </section>
    </article>
  );
}
