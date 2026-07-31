import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GamePhase, AdminLogin, SearchResult } from "@/types/game";
import { searchResults } from "@/data/searchData";

// ========== 工具函数 ==========

/** 大小写不敏感匹配关键词（含别名） */
function findResult(keyword: string): SearchResult | null {
  const lower = keyword.toLowerCase();
  return (
    searchResults.find(
      (r) =>
        r.keyword.toLowerCase() === lower ||
        (r.aliases && r.aliases.some((a) => a.toLowerCase() === lower))
    ) ?? null
  );
}

// ========== 状态类型 ==========

interface GameState {
  /** 当前游戏阶段 */
  gamePhase: GamePhase;
  /** 所有已搜索的关键词 */
  searchHistory: string[];
  /** 已解锁可用的关键词 */
  unlockedKeywords: string[];
  /** 管理员登录状态 */
  adminLogin: AdminLogin;
  /** 已成功解密的文件（关键词） */
  decryptedFiles: string[];
  /** 是否显示开场画面 */
  showIntro: boolean;
  /** 是否显示结局画面 */
  showEnding: boolean;
  /** 结局类型 */
  endingType: "" | "good" | "bad";
  /** 累计搜索次数 */
  searchedCount: number;
  /** 游戏开始时间戳 */
  startTime: number | null;
  /** 当前正在展示结果的关键词 */
  currentResult: string | null;

  // ===== 动作 =====
  dismissIntro: () => void;
  searchKeyword: (keyword: string) => void;
  setCurrentResult: (keyword: string) => void;
  clearCurrentResult: () => void;
  loginAdmin: (username: string, password: string) => boolean;
  decryptFile: (keyword: string, password: string) => boolean;
  unlockGoodPath: () => void;
  unlockBadPath: () => void;
  getResult: (keyword: string) => SearchResult | null;
  resetGame: () => void;
}

// ========== 初始状态 ==========

const initialState = {
  gamePhase: "intro" as GamePhase,
  searchHistory: [] as string[],
  unlockedKeywords: [] as string[],
  adminLogin: { isLoggedIn: false, username: "" } as AdminLogin,
  decryptedFiles: [] as string[],
  showIntro: true,
  showEnding: false,
  endingType: "" as "" | "good" | "bad",
  searchedCount: 0,
  startTime: null as number | null,
  currentResult: null as string | null,
};

// ========== Store ==========

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ---- 关闭开场画面，记录开始时间 ----
      dismissIntro: () =>
        set({ showIntro: false, startTime: Date.now() }),

      // ---- 搜索关键词 ----
      searchKeyword: (keyword: string) => {
        const trimmed = keyword.trim();
        if (!trimmed) return;

        const state = get();
        const result = findResult(trimmed);

        const updates: Partial<GameState> = {
          searchedCount: state.searchedCount + 1,
          currentResult: trimmed,
        };

        if (!state.searchHistory.includes(trimmed)) {
          updates.searchHistory = [...state.searchHistory, trimmed];
        }

        let newUnlocked = [...state.unlockedKeywords];

        if (result) {
          const hasLoginBlock =
            result.requiresLogin && !state.adminLogin.isLoggedIn;
          const hasPasswordBlock =
            result.requiresPassword &&
            !state.decryptedFiles.includes(result.keyword);

          if (!newUnlocked.includes(result.keyword)) {
            newUnlocked.push(result.keyword);
          }

          if (!hasLoginBlock && !hasPasswordBlock) {
            // 可见线索 + 条件已满足的隐藏线索
            const clueKeywords = result.clues
              .filter((c) => !c.hidden || (c.revealCondition && newUnlocked.includes(c.revealCondition)))
              .map((c) => c.nextKeyword)
              .filter((k) => k && !newUnlocked.includes(k));

            if (clueKeywords.length > 0) {
              newUnlocked.push(...clueKeywords);
            }
          }

          // 搜索「回」时解锁好结局路线
          if (trimmed === "回" && !newUnlocked.includes("good_ending_path")) {
            newUnlocked.push("good_ending_path");
            // 回溯已搜索的所有结果，解锁条件已满足的隐藏线索
            for (const prevKw of history) {
              const prevResult = findResult(prevKw);
              if (prevResult?.clues) {
                prevResult.clues
                  .filter((c) => c.revealCondition && newUnlocked.includes(c.revealCondition))
                  .map((c) => c.nextKeyword)
                  .filter((k) => k && !newUnlocked.includes(k))
                  .forEach((k) => { newUnlocked.push(k); });
              }
            }
          }
        }

        const history = updates.searchHistory ?? state.searchHistory;

        if (history.includes("曝光")) {
          updates.gamePhase = "ending";
          updates.showEnding = true;
          updates.endingType = "good";
        } else if (
          history.includes("结局") &&
          history.includes("第九位茶客")
        ) {
          updates.gamePhase = "ending";
          updates.showEnding = true;
          updates.endingType = "bad";
        }

        updates.unlockedKeywords = newUnlocked;
        set(updates);
      },

      setCurrentResult: (keyword: string) =>
        set({ currentResult: keyword }),

      clearCurrentResult: () => set({ currentResult: null }),

      loginAdmin: (username: string, password: string) => {
        const matched = searchResults.find(
          (r) =>
            r.loginUser === username && r.loginPassword === password
        );
        if (matched) {
          set({ adminLogin: { isLoggedIn: true, username } });
          return true;
        }
        return false;
      },

      decryptFile: (keyword: string, password: string) => {
        const result = findResult(keyword);
        if (!result || !result.requiresPassword) return false;
        if (password === result.requiresPassword) {
          set((s) => {
            const alreadyDecrypted = s.decryptedFiles.includes(keyword);
            const newDecrypted = alreadyDecrypted
              ? s.decryptedFiles
              : [...s.decryptedFiles, keyword];

            // 解密成功后解锁该文件的可视线索
            const newClues = alreadyDecrypted
              ? []
              : result.clues
                  .filter((c) => !c.hidden)
                  .map((c) => c.nextKeyword)
                  .filter((k) => k && !s.unlockedKeywords.includes(k));

            return {
              decryptedFiles: newDecrypted,
              unlockedKeywords: newClues.length > 0
                ? [...s.unlockedKeywords, ...newClues]
                : s.unlockedKeywords,
            };
          });
          return true;
        }
        return false;
      },

      unlockGoodPath: () =>
        set((s) => ({
          unlockedKeywords: s.unlockedKeywords.includes("good_ending_path")
            ? s.unlockedKeywords
            : [...s.unlockedKeywords, "good_ending_path"],
        })),

      unlockBadPath: () =>
        set((s) => ({
          unlockedKeywords: s.unlockedKeywords.includes("bad_ending_path")
            ? s.unlockedKeywords
            : [...s.unlockedKeywords, "bad_ending_path"],
        })),

      getResult: (keyword: string) => findResult(keyword),

      resetGame: () => set({ ...initialState }),
    }),
    {
      name: "arg-tea-game-save",
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<GameState>),
        // 每次加载强制从手机阶段开始
        showIntro: true,
        showEnding: false,
        endingType: "",
        currentResult: null,
      }),
    }
  )
);
