# ARG邪教登山失踪事件 — 网页游戏开发计划

## 1. 项目概述

一款以"大学生登山失踪"为主题的ARG（替代现实游戏）网页应用。玩家扮演调查者，通过浏览失踪学生留下的数字痕迹（聊天记录、照片、日记、加密文件等），逐步揭开一个隐藏在深山中的邪教组织的秘密。

**核心体验**：模拟一台被恢复的失踪者手机/云端数据，玩家在碎片化信息中拼凑真相。

## 2. 当前状态分析

- 工作区为空，全新项目
- 技术栈待初始化：React + TypeScript + Vite + TailwindCSS
- 无后端需求（纯前端静态数据驱动）

## 3. 设计方案

### 3.1 美学方向：暗黑调查档案风格
- **色调**：深色背景（#0a0a0f），暗红强调色（#8b0000, #c41e3a），暗金辅助色（#9b870c）
- **氛围**：压抑、不安、神秘；类似翻阅一份被标记为"机密"的失踪案卷宗
- **字体**：标题用衬线字体（如 Playfair Display），正文用等宽/工业感字体（如 JetBrains Mono 或 Space Mono）
- **质感**：噪点纹理叠加、扫描线效果、偶尔的"信号干扰"glitch效果
- **布局**：桌面优先，类桌面操作系统界面

### 3.2 故事背景概要
大学生**林深**（22岁，地质学专业）在一次独自登山考察后失踪。警方在山中找到他的背包，但人不见踪影。背包中的手机数据恢复后，揭示出他在调查一个名为"归墟会"的本地邪教组织——该组织相信山脉深处存在"圣所"，定期举行秘密仪式。林深的最后几条消息暗示他"找到了入口"，但随后一切通讯中断。

### 3.3 游戏机制
- **非线性的信息发现**：玩家自由浏览不同类别的数据
- **隐藏线索系统**：某些信息需要特定条件才会"解锁"（如先阅读某条消息后，另一条消息才会显示）
- **密码/解密小游戏**：部分加密文件需要玩家根据其他线索推断密码
- **进度追踪**：顶部显示"调查进度"百分比

## 4. 页面与模块设计

### 4.1 页面结构（单页应用，多面板布局）

| 页面/面板 | 模块 | 功能描述 |
|-----------|------|----------|
| **主界面** | 桌面模拟器 | 模拟一台手机的"主屏幕"，包含多个App图标入口 |
| **聊天记录** | 消息列表+对话面板 | WeChat风格聊天界面，展示林深与朋友、导师、邪教成员的对话 |
| **相册** | 照片网格+详情 | 带EXIF信息的照片查看器，部分照片有隐藏注释 |
| **备忘录** | 日记列表+阅读器 | 林深的野外考察笔记和个人日记 |
| **文件管理器** | 文件夹树+文件查看 | 研究资料、邪教文献扫描件、加密文件 |
| **地图** | 交互地图 | 标注林深考察路线、邪教活动地点、最后出现位置 |
| **调查板** | 线索连接图 | 可视化展示已发现线索之间的关联 |

### 4.2 页面详情

#### 主界面（手机模拟器）
- 手机外框（居中模拟iPhone/Android设备外观）
- 壁纸：暗色山脉轮廓
- App图标：消息、相册、备忘录、文件、地图、设置
- 顶部状态栏：信号格（时有时无）、电量（逐渐减少的视觉细节）
- 偶尔出现的"异常通知"弹窗（邪教发送的神秘消息）
- 解锁"隐藏App"后出现额外图标

#### 聊天记录面板
- 左侧联系人列表（朋友李铭、导师王教授、未知联系人[邪教成员代号"引路人"]）
- 右侧对话气泡，模仿微信风格
- 某些消息被"删除"（灰色虚线框），需要解谜恢复
- 图片消息可点击放大
- 语音消息显示为波形+文字转写

#### 相册面板
- 缩略图网格，hover放大预览
- 点击进入详情：大图 + EXIF信息（GPS坐标、时间戳）
- 部分照片有"隐藏图层"（通过调整亮度/对比度可见隐藏文字）
- GPS坐标可跳转到地图面板

#### 备忘录面板
- 左侧笔记列表，按时间倒序
- 右侧Markdown渲染的笔记内容
- 包含手绘风格的地图扫描件
- 某些文字被涂黑/遮盖，需要"解密"按钮揭示

#### 文件管理器面板
- 文件夹树：研究资料、个人文件、已删除（回收站）
- 支持的文件类型：PDF扫描件（图片模拟）、TXT文本、加密文件(.enc)
- 加密文件需要输入密码（密码散落在其他模块的线索中）

#### 地图面板
- 使用Leaflet或简单SVG实现的中国某山区地图（虚构地点）
- 标注点：大学、登山起点、营地、最后定位、邪教"圣所"
- 路线连线展示林深的移动轨迹
- 点击标注显示详细信息

#### 调查板面板
- Canvas或SVG实现的可视化线索连接图
- 已发现的线索以节点显示
- 相关线索之间自动连线
- 核心秘密节点（初始隐藏，进度达到一定阶段后揭示）

### 4.3 响应式设计
- 桌面端（主要目标）：1920x1080优化，左侧导航+右侧内容的两栏布局
- 平板端：单栏布局，导航折叠为汉堡菜单
- 手机端：简化为纯内容浏览模式，去掉手机外壳模拟

## 5. 核心流程

```mermaid
flowchart TD
    A["进入游戏 - 开机画面"] --> B["手机主屏幕"]
    B --> C["浏览聊天记录"]
    B --> D["查看相册"]
    B --> E["阅读备忘录"]
    B --> F["浏览文件"]
    
    C --> G["发现异常对话"]
    D --> H["发现GPS坐标线索"]
    E --> I["找到邪教笔记"]
    F --> J["解密文件-需密码"]
    
    G --> K["解锁新联系人"]
    H --> L["地图标注更新"]
    I --> M["获得文件密码"]
    
    K --> N["发现'归墟会'存在"]
    L --> N
    M --> O["解密邪教文献"]
    
    O --> P["揭开'圣所'位置"]
    N --> P
    
    P --> Q["解锁最终地点"]
    Q --> R["调查板完整解锁"]
    R --> S["结局：真相大白"]
```

## 6. 技术方案

### 6.1 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | React 18 + TypeScript |
| 构建 | Vite |
| 样式 | TailwindCSS 3 |
| 状态管理 | Zustand |
| 路由 | React Router DOM（可选，单页面板切换为主） |
| 图标 | Lucide React |
| 地图 | Leaflet + React-Leaflet |
| 动画 | Framer Motion |
| 数据 | 静态JSON/Markdown文件（模拟数据） |

### 6.2 项目结构

```
src/
├── components/
│   ├── layout/
│   │   ├── PhoneFrame.tsx          # 手机外框模拟器
│   │   ├── DesktopLayout.tsx       # 桌面端整体布局
│   │   ├── Sidebar.tsx             # 左侧导航栏
│   │   └── TopBar.tsx              # 顶部状态栏
│   ├── panels/
│   │   ├── HomeScreen.tsx          # 主屏幕（App图标网格）
│   │   ├── ChatPanel.tsx           # 聊天记录面板
│   │   ├── GalleryPanel.tsx        # 相册面板
│   │   ├── NotesPanel.tsx          # 备忘录面板
│   │   ├── FileManagerPanel.tsx    # 文件管理器面板
│   │   ├── MapPanel.tsx            # 地图面板
│   │   └── InvestigationBoard.tsx  # 调查板面板
│   ├── ui/
│   │   ├── ChatBubble.tsx          # 聊天气泡
│   │   ├── PhotoCard.tsx           # 照片卡片
│   │   ├── NoteViewer.tsx          # 笔记阅读器
│   │   ├── FileTree.tsx            # 文件树
│   │   ├── EncryptedFile.tsx       # 加密文件密码输入
│   │   ├── ClueNode.tsx            # 调查板线索节点
│   │   ├── GlitchText.tsx          # Glitch效果文字
│   │   ├── ProgressBar.tsx         # 调查进度条
│   │   └── Modal.tsx               # 通用弹窗
│   └── effects/
│       ├── NoiseOverlay.tsx        # 噪点叠加层
│       ├── ScanLines.tsx           # 扫描线效果
│       └── GlitchEffect.tsx        # 全局Glitch效果
├── data/
│   ├── chats.ts                    # 聊天记录数据
│   ├── photos.ts                   # 照片数据
│   ├── notes.ts                    # 备忘录数据
│   ├── files.ts                    # 文件/文档数据
│   ├── mapLocations.ts             # 地图标注数据
│   ├── clues.ts                    # 线索定义与关联
│   └── gameConfig.ts               # 游戏配置
├── store/
│   ├── useGameStore.ts             # 游戏主状态（进度、解锁项、已发现线索）
│   └── usePanelStore.ts            # 面板切换状态
├── hooks/
│   ├── useGameProgress.ts          # 调查进度计算
│   ├── useClueUnlock.ts            # 线索解锁逻辑
│   └── useGlitchEffect.ts          # 随机Glitch效果触发
├── utils/
│   ├── cipher.ts                   # 简单加密/解密工具
│   └── clueChecker.ts              # 线索依赖检查
├── App.tsx
├── main.tsx
└── index.css                       # Tailwind + 全局自定义样式
```

### 6.3 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 游戏主界面（桌面布局 + 面板切换） |

面板切换通过Zustand状态管理，不使用URL路由。

### 6.4 数据模型

```typescript
// 聊天消息
interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'voice' | 'deleted';
  imageUrl?: string;
  voiceTranscript?: string;
  isHidden?: boolean;        // 初始隐藏，满足条件后显示
  unlockCondition?: string;  // 解锁条件ID
}

// 联系人
interface Contact {
  id: string;
  name: string;
  avatar?: string;
  isUnknown?: boolean;       // 邪教联系人初始隐藏身份
  unlockCondition?: string;
  messages: ChatMessage[];
}

// 照片
interface Photo {
  id: string;
  url: string;
  thumbnail: string;
  caption: string;
  gps: { lat: number; lng: number };
  timestamp: string;
  hiddenNote?: string;       // 隐藏文字（通过调整亮度可见）
  unlockCondition?: string;
}

// 笔记
interface Note {
  id: string;
  title: string;
  content: string;           // Markdown格式
  date: string;
  isLocked?: boolean;
  unlockCondition?: string;
  redactedContent?: string;  // 被遮盖的内容，解锁后显示
}

// 文件
interface FileItem {
  id: string;
  name: string;
  type: 'txt' | 'pdf' | 'image' | 'encrypted';
  content: string;
  password?: string;         // 加密文件密码
  folder: string;            // 所属文件夹
  unlockCondition?: string;
}

// 地图位置
interface MapLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'start' | 'camp' | 'last_seen' | 'cult_site' | 'sanctuary';
  description: string;
  unlockCondition?: string;
}

// 线索
interface Clue {
  id: string;
  name: string;
  description: string;
  sourceType: 'chat' | 'photo' | 'note' | 'file' | 'map';
  sourceId: string;
  relatedClues: string[];    // 关联线索ID
  isDiscovered: boolean;
  category: 'cult_info' | 'personal' | 'location' | 'ritual';
}
```

## 7. 游戏数据设计（关键剧情节点）

### 7.1 线索与剧情链

1. **初始线索**（游戏开始时可见）
   - 林深发给朋友李铭的最后消息："我要去青云山做个地质采样，大概三天回来"
   - 备忘录中的考察计划
   - 相册中几张正常的山景照片

2. **第一阶段解锁**（阅读所有初始聊天记录后）
   - 林深与导师王教授的对话，提及"当地有一些不太对劲的传说"
   - 备忘录中出现关于"归墟会"的简略笔记
   - 相册中出现一张模糊的夜间照片（远处有火光）

3. **第二阶段解锁**（发现"归墟会"笔记后）
   - 解锁未知联系人"引路人"
   - 聊天中"引路人"警告林深"不要再调查了"
   - 文件管理器中解锁加密文件（密码藏在笔记中的日期组合）
   - 地图上出现新的标注点

4. **第三阶段解锁**（解密文件后）
   - 邪教内部文献揭示"圣所"的位置和仪式内容
   - 最后一条语音消息转写
   - 调查板显示完整线索网络
   - 解锁结局

### 7.2 密码/解谜设计
- 加密文件密码：笔记中多次出现的特殊日期组合（如仪式日期）
- 隐藏App解锁：在聊天记录中找到特定关键词
- 照片隐藏文字效果：CSS filter调整实现（brightness/contrast变换）

## 8. 关键设计决策

1. **纯前端实现**：所有数据为静态JSON，无需后端。玩家的"进度"存储在localStorage中。
2. **桌面优先**：核心体验针对桌面端大屏设计，手机端提供简化版。
3. **不使用真实AI/后端**：模拟的"信号干扰"、"数据恢复"均为前端视觉效果。
4. **照片/图片使用AI生成**：使用 `https://coresg-normal.trae.ai/api/ide/v1/text_to_image` 接口生成游戏内图片素材。
5. **中文内容**：所有游戏文本、UI文案均为中文。

## 9. 实施步骤

1. **初始化项目**：使用Vite + React + TypeScript + TailwindCSS模板创建项目
2. **搭建布局框架**：DesktopLayout、PhoneFrame、Sidebar、TopBar
3. **实现全局效果**：噪点纹理、扫描线、Glitch效果、暗色主题
4. **实现数据层**：创建所有游戏数据文件（聊天、照片、笔记、文件、地图、线索）
5. **实现状态管理**：Zustand store（游戏进度、解锁系统、面板切换）
6. **实现主屏幕**：App图标网格、解锁机制
7. **实现聊天面板**：联系人列表、消息气泡、删除消息恢复
8. **实现相册面板**：照片网格、详情查看、GPS跳转
9. **实现备忘录面板**：笔记列表、Markdown渲染、内容遮盖/揭示
10. **实现文件管理器**：文件树、文件查看、加密文件解密
11. **实现地图面板**：标注点、路线、交互
12. **实现调查板**：线索节点、连线、可视化
13. **实现解锁系统**：条件检查、进度计算
14. **润色与测试**：动画、过渡效果、bug修复

## 10. 验证方式

- `npm run dev` 启动后检查所有面板功能
- 验证解锁逻辑：按顺序触发条件，确认新内容正确出现
- 验证密码解密：输入正确/错误密码的行为
- 验证响应式：桌面/平板/手机三种尺寸下的布局正确性
- 验证localStorage持久化：刷新页面后进度保持
