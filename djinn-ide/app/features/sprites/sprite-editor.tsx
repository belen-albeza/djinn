import Button from "~/ui/button";
import { EyedropperIcon } from "@phosphor-icons/react";
import { Palette } from "./palette";
import { useProjectStore } from "~/features/base/project.store";

export function Toolbar() {
  return (
    <section className="h-min">
      <Button icon={EyedropperIcon} iconSize={32} variant="ghost" />
    </section>
  );
}

export function DrawingArea() {
  return (
    <section className="bg-black w-sprite-canvas h-sprite-canvas"></section>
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
        <DrawingArea />
        <Palette colors={useProjectStore.getState().palette} />
      </section>
    </article>
  );
}
