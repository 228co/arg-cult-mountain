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

        // 构建增量更新
        const updates: Partial<GameState> = {
          searchedCount: state.searchedCount + 1,
          currentResult: trimmed,
        };

        // 去重加入搜索历史
        if (!state.searchHistory.includes(trimmed)) {
          updates.searchHistory = [...state.searchHistory, trimmed];
        }

        // 合并已有 unlockedKeywords，后续可能追加
        let newUnlocked = [...state.unlockedKeywords];

        if (result) {
          const hasLoginBlock =
            result.requiresLogin && !state.adminLogin.isLoggedIn;
          const hasPasswordBlock =
            result.requiresPassword &&
            !state.decryptedFiles.includes(result.keyword);

          // 无论是否有阻碍，关键词本身先解锁（UI 层可通过结果判断是否需要登录/密码）
          if (!newUnlocked.includes(result.keyword)) {
            newUnlocked.push(result.keyword);
          }

          // 仅当没有登录或密码阻碍时才解锁线索指向的下一个关键词
          if (!hasLoginBlock && !hasPasswordBlock) {
            const clueKeywords = result.clues
              .filter((c) => !c.hidden)
              .map((c) => c.nextKeyword)
              .filter((k) => !newUnlocked.includes(k));

            if (clueKeywords.length > 0) {
              newUnlocked.push(...clueKeywords);
            }
          }
        }
        // 无匹配结果 = 干扰词，仅记入历史，不解锁任何内容

        // 阶段推进判断（基于最新 searchHistory）
        const history = updates.searchHistory ?? state.searchHistory;
        const historyLen = history.length;

        // 结局检测（优先级最高）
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
        } else if (historyLen >= 17) {
          updates.gamePhase = "deep_web";
        } else if (historyLen >= 12) {
          updates.gamePhase = "digging";
        } else if (historyLen >= 4) {
          updates.gamePhase = "surface";
        }

        updates.unlockedKeywords = newUnlocked;
        set(updates);
      },

      // ---- 设置当前展示结果 ----
      setCurrentResult: (keyword: string) =>
        set({ currentResult: keyword }),

      // ---- 清除当前展示结果 ----
      clearCurrentResult: () => set({ currentResult: null }),

      // ---- 管理员登录 ----
      loginAdmin: (username: string, password: string) => {
        const matched = searchResults.find(
          (r) =>
            r.loginUser === username && r.loginPassword === password
        );

        if (matched) {
          set({
            adminLogin: { isLoggedIn: true, username },
          });
          return true;
        }
        return false;
      },

      // ---- 解密文件 ----
      decryptFile: (keyword: string, password: string) => {
        const result = findResult(keyword);
        if (!result || !result.requiresPassword) return false;

        if (password === result.requiresPassword) {
          set((s) => ({
            decryptedFiles: s.decryptedFiles.includes(keyword)
              ? s.decryptedFiles
              : [...s.decryptedFiles, keyword],
          }));
          return true;
        }
        return false;
      },

      // ---- 解锁好结局路径 ----
      unlockGoodPath: () =>
        set((s) => ({
          unlockedKeywords: s.unlockedKeywords.includes("good_ending_path")
            ? s.unlockedKeywords
            : [...s.unlockedKeywords, "good_ending_path"],
        })),

      // ---- 解锁坏结局路径 ----
      unlockBadPath: () =>
        set((s) => ({
          unlockedKeywords: s.unlockedKeywords.includes("bad_ending_path")
            ? s.unlockedKeywords
            : [...s.unlockedKeywords, "bad_ending_path"],
        })),

      // ---- 查找搜索结果 ----
      getResult: (keyword: string) => findResult(keyword),

      // ---- 完全重置 ----
      resetGame: () => set({ ...initialState }),
    }),
    {
      name: "arg-tea-game-save",
    }
  )
);
