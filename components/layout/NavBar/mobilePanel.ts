"use client";

import { create } from "zustand";

export type MobileNavPanel = "search" | "menu" | null;

interface MobileNavPanelState {
  activePanel: MobileNavPanel;
  toggle: (panel: Exclude<MobileNavPanel, null>) => void;
  close: () => void;
}

// One shared state so the mobile Search and Menu panels can never be open together.
export const useMobileNavPanel = create<MobileNavPanelState>((set) => ({
  activePanel: null,
  toggle: (panel) =>
    set((state) => ({
      activePanel: state.activePanel === panel ? null : panel,
    })),
  close: () => set({ activePanel: null }),
}));

// Panels are mobile-only (below xl); drop any open one when the layout switches to desktop.
if (typeof window !== "undefined") {
  window.matchMedia("(min-width: 1280px)").addEventListener("change", (event) => {
    if (event.matches) useMobileNavPanel.getState().close();
  });
}
