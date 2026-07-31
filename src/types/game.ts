// ========== 游戏核心类型定义 ==========

/** 面板标识 */
export type PanelId = "home" | "chat" | "gallery" | "notes" | "files" | "map" | "investigation";

/** 聊天消息类型 */
export type MessageType = "text" | "image" | "voice" | "deleted";

/** 聊天消息 */
export interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: MessageType;
  imageUrl?: string;
  voiceTranscript?: string;
  isHidden?: boolean;
  unlockCondition?: string;
}

/** 联系人 */
export interface Contact {
  id: string;
  name: string;
  avatar?: string;
  isUnknown?: boolean;
  unlockCondition?: string;
  messages: ChatMessage[];
}

/** 照片 */
export interface Photo {
  id: string;
  url: string;
  thumbnail: string;
  caption: string;
  gps: { lat: number; lng: number };
  timestamp: string;
  hiddenNote?: string;
  unlockCondition?: string;
}

/** 笔记 */
export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  isLocked?: boolean;
  unlockCondition?: string;
  redactedContent?: string;
}

/** 文件条目 */
export interface FileItem {
  id: string;
  name: string;
  type: "txt" | "pdf" | "image" | "encrypted";
  content: string;
  password?: string;
  folder: string;
  unlockCondition?: string;
}

/** 地图位置类型 */
export type LocationType = "start" | "camp" | "last_seen" | "cult_site" | "sanctuary";

/** 地图标注点 */
export interface MapLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: LocationType;
  description: string;
  unlockCondition?: string;
}

/** 线索分类 */
export type ClueCategory = "cult_info" | "personal" | "location" | "ritual";

/** 线索 */
export interface Clue {
  id: string;
  name: string;
  description: string;
  sourceType: "chat" | "photo" | "note" | "file" | "map";
  sourceId: string;
  relatedClues: string[];
  isDiscovered: boolean;
  category: ClueCategory;
}

/** 游戏阶段 */
export type GamePhase = "intro" | "phase1" | "phase2" | "phase3" | "ending";

/** 解锁条件 */
export interface UnlockCondition {
  id: string;
  type: "read_chat" | "read_note" | "discover_clue" | "view_photo" | "decrypt_file" | "all_of" | "any_of";
  targetId?: string;
  conditions?: string[];
}
