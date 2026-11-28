import { cn } from "~/utils/cn";
import type { Palette as PaletteType } from "~/features/base/project.store";
import { useSpriteEditorStore } from "./sprite-editor.store";

function Color({
  color,
  selected,
  onClick,
}: {
  color: number;
  selected: boolean | undefined;
  onClick: () => void | undefined;
}) {
  const hexColor = `#${color.toString(16).padStart(6, "0")}`;

  return (
    <div
      role="gridcell"
      aria-current={selected}
      aria-label={`Color ${hexColor}`}
      className={cn(
        "w-full h-full",
        selected &&
          "shadow-[inset_0_0_0_--spacing(1)_white,inset_0_0_0_--spacing(2)_var(--color-ink)]",
      )}
      style={{ backgroundColor: hexColor }}
      onClick={onClick}
    ></div>
  );
}

export function Palette({ colors }: { colors: PaletteType }) {
  const { selectedColor, setSelectedColor } = useSpriteEditorStore();

  return (
    <section
      role="grid"
      aria-label="Sprite palette"
      className="bg-black text-white w-sprite-palette h-sprite-palette grid grid-cols-4 grid-rows-4 shadow-grotesk-ink"
    >
      {colors.map((color, index) => (
        <Color
          color={color}
          key={index}
          selected={selectedColor === index}
          onClick={() => setSelectedColor(index)}
        />
      ))}
    </section>
  );
}
