import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GamePhase, PanelId, UnlockCondition } from "@/types/game";
import { unlockConditions } from "@/data/gameConfig";

interface GameState {
  gamePhase: GamePhase;
  discoveredClues: string[];
  unlockedItems: string[];
  decryptedFiles: string[];
  viewedItems: string[];
  readMessages: string[];
  progress: number;
  showIntro: boolean;
  showEnding: boolean;

  // 动作
  discoverClue: (clueId: string) => void;
  unlockItem: (itemId: string) => void;
  decryptFile: (fileId: string) => void;
  viewItem: (itemId: string) => void;
  readMessage: (msgId: string) => void;
  setGamePhase: (phase: GamePhase) => void;
  dismissIntro: () => void;
  showEndingScene: () => void;
  resetGame: () => void;
  checkAndUnlock: () => void;
}

function evaluateCondition(cond: UnlockCondition | undefined, state: GameState): boolean {
  if (!cond) return false;
  
  switch (cond.type) {
    case "read_chat":
      return cond.targetId ? state.readMessages.includes(cond.targetId) : false;
    case "read_note":
      return cond.targetId ? state.viewedItems.includes(cond.targetId) : false;
    case "discover_clue":
      return cond.targetId ? state.discoveredClues.includes(cond.targetId) : false;
    case "view_photo":
      return cond.targetId ? state.viewedItems.includes(cond.targetId) : false;
    case "decrypt_file":
      return cond.targetId ? state.decryptedFiles.includes(cond.targetId) : false;
    case "all_of":
      return cond.conditions
        ? cond.conditions.every((cId) =>
            evaluateCondition(
              unlockConditions.find((uc) => uc.id === cId),
              state
            )
          )
        : false;
    case "any_of":
      return cond.conditions
        ? cond.conditions.some((cId) =>
            evaluateCondition(
              unlockConditions.find((uc) => uc.id === cId),
              state
            )
          )
        : false;
    default:
      return false;
  }
}

function calculateProgress(state: GameState): number {
  const totalClues = 15; // 总线索数
  const discovered = state.discoveredClues.length;
  const unlocked = state.unlockedItems.length;
  const decrypted = state.decryptedFiles.length;
  return Math.min(100, Math.round(((discovered + unlocked * 0.5 + decrypted) / (totalClues + 3)) * 100));
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      gamePhase: "intro",
      discoveredClues: [],
      unlockedItems: [],
      decryptedFiles: [],
      viewedItems: [],
      readMessages: [],
      progress: 0,
      showIntro: true,
      showEnding: false,

      discoverClue: (clueId) =>
        set((s) => {
          if (s.discoveredClues.includes(clueId)) return s;
          const newState = {
            discoveredClues: [...s.discoveredClues, clueId],
          };
          return { ...newState, progress: calculateProgress({ ...s, ...newState }) };
        }),

      unlockItem: (itemId) =>
        set((s) => {
          if (s.unlockedItems.includes(itemId)) return s;
          return { unlockedItems: [...s.unlockedItems, itemId] };
        }),

      decryptFile: (fileId) =>
        set((s) => {
          if (s.decryptedFiles.includes(fileId)) return s;
          const newState = { decryptedFiles: [...s.decryptedFiles, fileId] };
          return { ...newState, progress: calculateProgress({ ...s, ...newState }) };
        }),

      viewItem: (itemId) =>
        set((s) => {
          if (s.viewedItems.includes(itemId)) return s;
          return { viewedItems: [...s.viewedItems, itemId] };
        }),

      readMessage: (msgId) =>
        set((s) => {
          if (s.readMessages.includes(msgId)) return s;
          return { readMessages: [...s.readMessages, msgId] };
        }),

      setGamePhase: (phase) => set({ gamePhase: phase }),

      dismissIntro: () => set({ showIntro: false }),

      showEndingScene: () => set({ showEnding: true }),

      resetGame: () =>
        set({
          gamePhase: "intro",
          discoveredClues: [],
          unlockedItems: [],
          decryptedFiles: [],
          viewedItems: [],
          readMessages: [],
          progress: 0,
          showIntro: true,
          showEnding: false,
        }),

      checkAndUnlock: () => {
        const state = get();
        const newUnlocks: string[] = [];

        unlockConditions.forEach((cond) => {
          if (
            !state.unlockedItems.includes(cond.id) &&
            evaluateCondition(cond, state)
          ) {
            newUnlocks.push(cond.id);
          }
        });

        if (newUnlocks.length > 0) {
          set((s) => ({
            unlockedItems: [...s.unlockedItems, ...newUnlocks],
            progress: calculateProgress({
              ...s,
              unlockedItems: [...s.unlockedItems, ...newUnlocks],
            }),
          }));
        }

        // 检测阶段推进
        const afterUnlock = [...state.unlockedItems, ...newUnlocks];
        if (
          afterUnlock.includes("phase1_complete") &&
          state.gamePhase === "intro"
        ) {
          set({ gamePhase: "phase1" });
        }
        if (
          afterUnlock.includes("phase2_complete") &&
          (state.gamePhase === "intro" || state.gamePhase === "phase1")
        ) {
          set({ gamePhase: "phase2" });
        }
        if (
          afterUnlock.includes("phase3_complete") &&
          state.gamePhase !== "ending"
        ) {
          set({ gamePhase: "phase3" });
        }
      },
    }),
    {
      name: "arg-cult-game-save",
    }
  )
);
