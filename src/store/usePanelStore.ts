import { create } from "zustand";
import type { PanelId } from "@/types/game";

interface PanelState {
  activePanel: PanelId;
  chatContactId: string | null;
  setActivePanel: (panel: PanelId) => void;
  openChatWithContact: (contactId: string) => void;
}

export const usePanelStore = create<PanelState>((set) => ({
  activePanel: "home",
  chatContactId: null,
  setActivePanel: (panel) => set({ activePanel: panel }),
  openChatWithContact: (contactId) =>
    set({ activePanel: "chat", chatContactId: contactId }),
}));
