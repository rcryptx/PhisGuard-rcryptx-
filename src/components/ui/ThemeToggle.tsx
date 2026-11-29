import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/features/theme/useTheme";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-200',
        'border-border-default bg-surface text-text-secondary',
        'hover:bg-surface-hover hover:border-border-strong',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
      )}
    >
      {theme === "dark" ? (
        <Sun aria-hidden="true" size={16} strokeWidth={1.75} />
      ) : (
        <Moon aria-hidden="true" size={16} strokeWidth={1.75} />
      )}
    </button>
  );
}