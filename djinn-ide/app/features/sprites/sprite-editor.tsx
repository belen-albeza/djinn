import { useProjectStore } from "~/features/base/project.store";
import Button from "~/ui/button";
import { EyedropperIcon } from "@phosphor-icons/react";

import { Palette } from "./palette";
import SpriteBankViewer, { CELL_SIZE } from "./sprite-bank";

export function Toolbar() {
  return (
    <section className="h-min">
      <Button icon={EyedropperIcon} iconSize={32} variant="ghost" />
    </section>
  );
}

export function DrawingArea({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <canvas
      className="bg-black w-sprite-canvas h-sprite-canvas"
      width={width}
      height={height}
    ></canvas>
  );
}

export default function SpriteEditor() {
  return (
    <article
      data-testid="sprite-editor"
      className={"grid grid-rows-[auto_auto] h-min gap-2 m-2"}
    >
      <section className="grid grid-cols-[auto_auto_auto] gap-2 max-w-fit">
        <Toolbar />
        <DrawingArea width={CELL_SIZE} height={CELL_SIZE} />
        <Palette colors={useProjectStore.getState().palette} />
      </section>
      <section className="grid gap-2 max-w-fit ml-10">
        <SpriteBankViewer />
      </section>
    </article>
  );
}
