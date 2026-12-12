import {
  createContext,
  useCallback,
  useContext,
  type ButtonHTMLAttributes,
} from "react";

import { cn } from "~/utils/cn";
import type { Icon as IconType } from "@phosphor-icons/react";
import Button from "./button";

interface ToogleGroupContextValue {
  value: string;
  select: (value: string) => void;
}

const ToggleGroupContext = createContext<ToogleGroupContextValue | null>(null);

function useToggleGroupContext() {
  const ctx = useContext(ToggleGroupContext);
  if (!ctx) {
    throw new Error(
      "This element must be rendered as a child of a <ToggleGroup>",
    );
  }
  return ctx;
}

interface ToggleGroupProps<T extends string> {
  children?: React.ReactNode;
  className?: string;
  value: T;
  onChange?: (value: T) => void;
}

export default function ToggleGroup<T extends string>({
  children,
  className,
  value,
  onChange,
  ...other
}: ToggleGroupProps<T>) {
  return (
    <ToggleGroupContext.Provider
      value={{
        value,
        select: (next) => {
          onChange?.(next as T);
        },
      }}
    >
      <div
        role="radiogroup"
        aria-orientation="vertical"
        className={cn(
          "flex flex-col shadow-grotesk-ink bg-ink rounded",
          className,
        )}
        {...other}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

interface ToggleGroupItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "role" | "onClick"
> {
  value: string;
  "aria-label": string;
  icon: IconType;
}

export function ToggleGroupItem({
  value,
  icon,
  "aria-label": ariaLabel,
  ...other
}: ToggleGroupItemProps) {
  const { value: selectedValue, select } = useToggleGroupContext();
  const isSelected = selectedValue === value;

  return (
    <Button
      type="button"
      value={value}
      icon={icon}
      iconSize={48}
      variant="ghost"
      aria-checked={isSelected}
      onClick={() => select(value)}
      aria-label={ariaLabel}
      className={cn(
        "first:rounded-t last:rounded-b border-2 border-ink",
        "bg-sand-50 text-ink hover:bg-sand-200",
        "aria-checked:bg-burst aria-checked:text-ink aria-checked:hover:bg-burst-400",
      )}
      {...other}
    />
  );
}
