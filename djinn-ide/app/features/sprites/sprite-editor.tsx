import { useRef, useEffect, useCallback } from "react";

import Button from "~/ui/button";
import TabSwitch from "~/ui/tab-switch";
import { useState } from "react";

import { EyedropperIcon } from "@phosphor-icons/react";
import { Palette } from "./palette";
import {
  useProjectStore,
  type Palette as PaletteType,
} from "~/features/base/project.store";

const PAGE_ROWS = 4;
const PAGE_COLS = 16;
const CELL_SIZE = 8;
const PAGE_PIXELS = PAGE_COLS * CELL_SIZE * PAGE_ROWS * CELL_SIZE;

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

// Uint32 array stores in little endian, but image data is RGBA, so we need to convert to ABGR
function toABGR(palette: PaletteType): Uint32Array {
  return Uint32Array.from(
    palette,
    (rgb) =>
      0xff000000 | ((rgb & 0xff) << 16) | (rgb & 0xff00) | ((rgb >> 16) & 0xff),
  );
}

function drawPage(
  canvas: HTMLCanvasElement,
  memory: Uint8Array,
  palette: PaletteType,
  page: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const image = new ImageData(PAGE_COLS * CELL_SIZE, PAGE_ROWS * CELL_SIZE);
  const pixels = new Uint32Array(image.data.buffer);
  const colors = toABGR(palette);

  const offset = page * PAGE_PIXELS;
  for (let i = 0; i < PAGE_PIXELS; i++) {
    const pixel = memory[offset + i];
    pixels[i] = colors[pixel & 0x0f];
  }

  ctx.putImageData(image, 0, 0);
}

function SpriteBankPage({
  page,
  selectedCell,
  onCellClick,
}: {
  page: number;
  selectedCell: number;
  onCellClick?: (cell: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = ({
      memory,
      palette,
    }: {
      memory: Uint8Array;
      palette: PaletteType;
    }) => {
      drawPage(canvas, memory, palette, page);
    };

    draw(useProjectStore.getState());

    // redraw outside of react -> update pixels, not mount/unmount components
    return useProjectStore.subscribe((state, prev) => {
      if (state.memory !== prev.memory || state.palette !== prev.palette) {
        draw(state);
      }
    });
  }, [page]);

  const isSelectedCellVisible =
    selectedCell >= page * PAGE_ROWS * PAGE_COLS &&
    selectedCell < (page + 1) * PAGE_ROWS * PAGE_COLS;

  const offsetCell = selectedCell % (PAGE_COLS * PAGE_ROWS);

  const col = offsetCell % PAGE_COLS;
  const row = Math.floor(offsetCell / PAGE_COLS);

  const Frame = () => {
    if (isSelectedCellVisible) {
      return (
        <div
          className="absolute top-0 left-0 w-sprite-bank-cell h-sprite-bank-cell shadow-[0_0_0_4px_var(--color-paper),0_0_0_8px_var(--color-ink)]"
          style={{
            top: `${row * CELL_SIZE * 4}px`,
            left: `${col * CELL_SIZE * 4}px`,
          }}
        ></div>
      );
    }
    return null;
  };

  const onCanvasClick: React.MouseEventHandler<HTMLCanvasElement> = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect) return;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const col = Math.floor(x / (CELL_SIZE * 4));
      const row = Math.floor(y / (CELL_SIZE * 4));
      const startCell = page * PAGE_COLS * PAGE_ROWS;
      const cell = row * PAGE_COLS + col + startCell;
      onCellClick?.(cell);
    },
    [onCellClick, page],
  );

  return (
    <div className="overflow-hidden">
      <div className="relative border-4 border-black content-box">
        <Frame />
        <canvas
          ref={canvasRef}
          className="bg-black w-sprite-bank-width h-sprite-bank-height pixelated "
          width={PAGE_COLS * CELL_SIZE}
          height={PAGE_ROWS * CELL_SIZE}
          onClick={onCanvasClick}
        ></canvas>
      </div>
    </div>
  );
}

export function SpriteBankViewer() {
  const [selectedPage, setSelectedPage] = useState<string>("page-0");
  const [selectedCell, setSelectedCell] = useState<number>(0);

  return (
    <TabSwitch
      tabs={Array.from({ length: 4 }, (_, i) => ({
        label: `${i}`,
        id: `page-${i}`,
        content: (
          <SpriteBankPage
            page={i}
            selectedCell={selectedCell}
            onCellClick={(cell) => setSelectedCell(cell)}
          />
        ),
      }))}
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
        <DrawingArea width={CELL_SIZE} height={CELL_SIZE} />
        <Palette colors={useProjectStore.getState().palette} />
      </section>
      <section className="grid gap-2 max-w-fit ml-10">
        <SpriteBankViewer />
      </section>
    </article>
  );
}
