"use client";

import {
  Drawer,
  DrawerContent,
  DrawerOverlay,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { IDrawer } from "@/interfaces/drawerInterface";

export function DrawerComp({
  setOpen,
  open,
  trigger,
  children,
  className,
  //   ismobile,
  swipeDirection = "right",
  showSwipeHandle,
  //   removeBackDrop,
}: IDrawer) {
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      //   modal={false}
      showSwipeHandle={showSwipeHandle}
      swipeDirection={swipeDirection}>
      <DrawerOverlay className="bg-black/10 rounded-none backdrop-blur-none! opacity-0! " />
      <DrawerTrigger nativeButton={false} render={trigger} />
      <DrawerContent
        className={`z-500! p-0 ${className}`}
        overlayClassName="bg-black/40 supports-backdrop-filter:backdrop-blur-none">
        {children}
      </DrawerContent>
    </Drawer>
  );
}
