import type { Palette as PaletteType } from "~/features/base/project.store";

function Color({ color }: { color: number }) {
  return (
    <div
      className="w-full h-full"
      style={{ backgroundColor: `#${color.toString(16).padStart(6, "0")}` }}
    ></div>
  );
}

export function Palette({ colors }: { colors: PaletteType }) {
  return (
    <section className="bg-black text-white w-sprite-palette h-sprite-palette grid grid-cols-4 grid-rows-4 shadow-grotesk-ink">
      {colors.map((color, index) => (
        <Color color={color} key={index} />
      ))}
    </section>
  );
}
