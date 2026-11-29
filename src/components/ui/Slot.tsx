import type { ComponentPropsWithoutRef, ElementType } from 'react';

type SlotProps<T extends ElementType> = ComponentPropsWithoutRef<T> & {
  asChild?: boolean;
  children: React.ReactNode;
};

export function Slot<T extends ElementType>({
  asChild = false,
  children,
}: SlotProps<T>) {
  if (asChild) {
    return children;
  }
  // This shouldn't happen in our usage since we only use asChild={true}
  return <>{children}</>;
}