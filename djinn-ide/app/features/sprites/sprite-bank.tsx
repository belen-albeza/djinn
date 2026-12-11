import { useRef, useEffect, useCallback, useState } from "react";
import {
  useProjectStore,
  type Palette as PaletteType,
} from "~/features/base/project.store";
import { CELL_SIZE, useSpriteSheetView } from "./spritesheet";
import TabSwitch from "~/ui/tab-switch";

const PAGE_ROWS = 4;
const PAGE_COLS = 16;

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

  useSpriteSheetView(canvasRef, {
    x: 0,
    y: page * PAGE_ROWS * CELL_SIZE,
    width: PAGE_COLS * CELL_SIZE,
    height: PAGE_ROWS * CELL_SIZE,
  });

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

export default function SpriteBankViewer({
  onSpriteSelectionChange,
}: {
  onSpriteSelectionChange?: (cell: number) => void;
}) {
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
            onCellClick={(cell) => {
              setSelectedCell(cell);
              onSpriteSelectionChange?.(cell);
            }}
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
