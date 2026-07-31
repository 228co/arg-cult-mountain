import type { UnlockCondition } from "@/types/game";

/** 解锁条件定义 */
export const unlockConditions: UnlockCondition[] = [
  // Phase 1 解锁条件：阅读初始聊天记录后
  {
    id: "phase1_start",
    type: "all_of",
    conditions: ["read_li_ming_all", "read_notes_plan"],
  },
  // 阅读导师消息后解锁新笔记
  {
    id: "unlock_note_cult",
    type: "read_note",
    targetId: "note_plan",
  },
  // 发现夜间照片
  {
    id: "unlock_photo_night",
    type: "all_of",
    conditions: ["read_li_ming_all"],
  },
  // Phase 2：发现归墟会笔记后
  {
    id: "phase2_start",
    type: "read_note",
    targetId: "note_cult",
  },
  // 解锁引路人联系人
  {
    id: "unlock_contact_guide",
    type: "read_note",
    targetId: "note_cult",
  },
  // 解锁加密文件
  {
    id: "unlock_file_encrypted",
    type: "read_note",
    targetId: "note_cult",
  },
  // 解锁新地图标注
  {
    id: "unlock_map_cult",
    type: "read_note",
    targetId: "note_cult",
  },
  // Phase 3：解密文件后
  {
    id: "phase3_start",
    type: "decrypt_file",
    targetId: "file_cult_doc",
  },
  // 解锁最后语音消息
  {
    id: "unlock_voice_last",
    type: "decrypt_file",
    targetId: "file_cult_doc",
  },
  // 结局触发器
  {
    id: "phase3_complete",
    type: "all_of",
    conditions: ["phase3_start", "unlock_voice_last"],
  },
];

/** 已读李铭所有可见消息条件 */
export const READ_LI_MING_ALL = "read_li_ming_all";
/** 已读考察计划笔记条件 */
export const READ_NOTES_PLAN = "read_notes_plan";
