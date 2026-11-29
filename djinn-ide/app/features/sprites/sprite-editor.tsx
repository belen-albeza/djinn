import Button from "~/ui/button";
import TabSwitch from "~/ui/tab-switch";
import { useState } from "react";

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

export function SpriteBankViewer() {
  const PanelContent = ({ page }: { page: number }) => {
    return (
      <>
        <canvas
          className="bg-black w-sprite-bank-width h-sprite-bank-height"
          width={8}
          height={8}
        ></canvas>
      </>
    );
  };

  const [selectedPage, setSelectedPage] = useState<string>("page-0");

  return (
    <TabSwitch
      tabs={[
        {
          label: "0",
          id: "page-0",
          content: <PanelContent page={0} />,
        },
        {
          label: "1",
          id: "page-1",
          content: <PanelContent page={1} />,
        },
        {
          label: "2",
          id: "page-2",
          content: <PanelContent page={2} />,
        },
        {
          label: "3",
          id: "page-3",
          content: <PanelContent page={3} />,
        },
      ]}
      selected={selectedPage}
      onChange={(id: string) => {
        setSelectedPage(id);
      }}
    />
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
        <DrawingArea width={8} height={8} />
        <Palette colors={useProjectStore.getState().palette} />
      </section>
      <section className="grid gap-2 max-w-fit ml-10">
        <SpriteBankViewer />
      </section>
    </article>
  );
}
