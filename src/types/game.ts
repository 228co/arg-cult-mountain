// ========== 雾隐茶馆 — 关键词搜索游戏类型定义 ==========

/** 搜索结果类型 */
export type ResultType =
  | "webpage"       // 普通网页
  | "news"          // 新闻文章
  | "forum"         // 论坛帖子
  | "social"        // 小红书/社交媒体帖子
  | "chat"          // 聊天记录
  | "photo"         // 照片
  | "document"      // 文档/笔记
  | "admin"         // 管理后台页面
  | "deep_web"      // 里网站页面
  | "encrypted"     // 加密内容
  | "terminal"      // 终端/命令行输出
  | "full_report";  // 完整报告

/** 搜索结果中嵌入的线索 */
export interface SearchClue {
  text: string;              // 线索提示文字
  nextKeyword: string;       // 提示的下一个关键词
  hidden: boolean;           // 是否初始隐藏
  revealCondition?: string;  // 揭示条件（已搜过某关键词后才显示）
}

/** 搜索结果 */
export interface SearchResult {
  keyword: string;           // 触发此结果的搜索词（支持多个同义词）
  aliases?: string[];        // 同义词/变体
  title: string;             // 结果标题
  type: ResultType;
  content: string;           // 主要文本内容（支持 Markdown）
  imageUrl?: string;         // 相关图片
  meta?: string;             // 来源/日期等元信息
  clues: SearchClue[];       // 内嵌的线索
  requiresPassword?: string; // 需要密码才能查看
  decryptedContent?: string; // 解密后显示的内容
  requiresLogin?: boolean;   // 需要登录才能查看
  loginUser?: string;        // 登录用户名
  loginPassword?: string;    // 登录密码
  unlockCondition?: string;  // 解锁条件（已搜过某关键词才可搜索）
}

/** 游戏阶段 */
export type GamePhase =
  | "intro"        // 开机
  | "tutorial"     // 教程阶段（初始关键词）
  | "surface"      // 表层调查
  | "digging"      // 深入挖掘
  | "deep_web"     // 里网站
  | "truth"        // 真相浮现
  | "ending";      // 结局

/** 管理员登录状态 */
export interface AdminLogin {
  isLoggedIn: boolean;
  username: string;
}
