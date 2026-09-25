export interface IDrawer {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  trigger: React.ReactElement;
  children: React.ReactNode;
  className?: string;
  ismobile?: boolean;
  swipeDirection?: "right" | "left" | "down" | "up";
  showSwipeHandle?: boolean;
  removeBackDrop?: boolean;
}
