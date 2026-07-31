import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Wifi, Battery, Signal, MessageCircle,
  Camera, Map, BookOpen, Globe, Heart, Bell,
} from "lucide-react";

const C = {
  wechatGreen: "#07c160",
  xhsRed: "#fe2c55",
  phoneBg: "#0d0d0d",
  appLabel: "#aaa",
  textPrimary: "#1a1a1a",
};

type AppView = "home" | "wechat" | "xiaohongshu";
type WechatView = "list" | "xiaowen" | "professor" | "jiaqi" | "official";

// ========== 消息数据 ==========
interface ChatMessage {
  sender: "self" | "other" | "system";
  text: string;
  time: string;
}

interface Contact {
  id: WechatView;
  name: string;
  avatar: string;
  lastMsg: string;
  time: string;
  badge: number;
  messages: ChatMessage[];
  design: string;
}

const contacts: Contact[] = [
  {
    id: "xiaowen",
    name: "小雯",
    avatar: "👩",
    lastMsg: "哦哦 那就好 那你忙",
    time: "10/16",
    badge: 3,
    design: "苏静不打句号。10/16两条消息带句号→不是本人。回收见#28日志。",
    messages: [
      { sender: "other", text: "静 你那个民俗学论文写得怎么样了", time: "10/12 15:30" },
      { sender: "self", text: "还在找 不过我最近翻到一个特别有意思的方向", time: "10/12 15:31" },
      { sender: "self", text: "成都老茶馆民俗", time: "10/12 15:32" },
      { sender: "self", text: "宽窄巷子那边有家叫「雾隐茶馆」的 据说有很多老规矩", time: "10/12 15:33" },
      { sender: "other", text: "茶馆有什么好研究的…", time: "10/12 15:34" },
      { sender: "self", text: "你不懂 我查到一个细节 它家茶单只有9款茶 每天只接9位客人 连紫砂壶都只有9把", time: "10/12 15:36" },
      { sender: "self", text: "所有东西都是9", time: "10/12 15:36" },
      { sender: "other", text: "9就9呗 讨个吉利嘛", time: "10/12 15:37" },
      { sender: "self", text: "嗯 长长久久 大家都这么说", time: "10/12 15:38" },
      { sender: "other", text: "欸 那地方能拍照吗 能的话帮我拍两张 我小红书缺素材", time: "10/12 15:40" },
      { sender: "self", text: "好像不让 我到时候看看", time: "10/12 15:41" },
      { sender: "self", text: "我预约上了 后天晚上去", time: "10/13 09:12" },
      { sender: "other", text: "大晚上的？？茶馆不都是白天去吗", time: "10/13 09:13" },
      { sender: "self", text: "它家只有晚上开", time: "10/13 09:15" },
      { sender: "other", text: "……行吧 那你自己注意点", time: "10/13 09:15" },
      { sender: "self", text: "我到了 里面的人在打牌 一种只有筒子的麻将", time: "10/15 22:30" },
      { sender: "other", text: "还有这种打法？", time: "10/15 22:31" },
      { sender: "self", text: "筒子只有一筒到九筒 九张牌", time: "10/15 22:32" },
      { sender: "self", text: "等等 他们好像发现我在拍照了", time: "10/15 22:41" },
      { sender: "other", text: "那你别拍了啊！！", time: "10/15 22:42" },
      { sender: "self", text: "小雯 如果我明天没回你消息 帮我——", time: "10/15 22:47" },
      { sender: "system", text: "⚠ 此消息未成功发送", time: "" },
      { sender: "self", text: "我没事，就是手机摔了，这两天用电脑登的。", time: "10/16 09:12" },
      { sender: "other", text: "？？你吓死我了 你昨晚发一半的消息什么意思", time: "10/16 09:12" },
      { sender: "self", text: "发错了，别多想，我过两天就回学校。", time: "10/16 09:13" },
      { sender: "other", text: "哦哦 那就好 那你忙", time: "10/16 09:14" },
    ],
  },
  {
    id: "professor",
    name: "张教授",
    avatar: "📚",
    lastMsg: "看到我留言后，先不要再去茶馆。直接联系我。",
    time: "10/18",
    badge: 2,
    design: "绝版书20分钟精确章节→#6论文作者即张明德。#6最新更新2021→沈知夏导师。",
    messages: [
      { sender: "self", text: "张老师好 我想把论文方向定在成都老茶馆民俗文化调研 您看可以吗", time: "10/10 14:00" },
      { sender: "other", text: "可以。这个方向我十年没带学生做了，你自己多注意。", time: "10/10 16:20" },
      { sender: "other", text: "参考书目发你：1.《巴蜀方志·风俗卷》2.《锦城旧闻》3.《蜀中茶事丛考》，第三章第二节。", time: "10/10 16:20" },
      { sender: "self", text: "谢谢老师 我会小心的", time: "10/10 16:22" },
      { sender: "other", text: "苏静，调研进展如何？", time: "10/14 09:00" },
      { sender: "self", text: "很顺利 我预约了明天去实地探访", time: "10/14 09:30" },
      { sender: "other", text: "好，注意安全，回头发我初稿。", time: "10/14 10:00" },
      { sender: "other", text: "苏静？你三天没回消息了。看到请联系我。", time: "10/18 08:00" },
      { sender: "other", text: "看到我留言后，先不要再去茶馆。直接联系我。", time: "10/18 08:01" },
    ],
  },
  {
    id: "jiaqi",
    name: "佳琪",
    avatar: "🏠",
    lastMsg: "对了 你外套还在椅子上搭着 你昨晚穿的什么出去的",
    time: "10/16",
    badge: 5,
    design: "电话6秒无人说话→#23抵押声音。撤回消息→床上动静。外套→没穿外套出门。",
    messages: [
      { sender: "other", text: "晚上一起吃饭不", time: "10/15 18:00" },
      { sender: "self", text: "不了 今晚要去宽窄巷子那边做个采访", time: "10/15 18:05" },
      { sender: "other", text: "哦好 早点回来", time: "10/15 18:06" },
      { sender: "other", text: "你到哪了 门禁快关了", time: "10/15 23:30" },
      { sender: "other", text: "苏静？？你还好吗", time: "10/16 00:15" },
      { sender: "other", text: "（语音通话 · 已接通 · 时长6秒）", time: "10/16 00:47" },
      { sender: "other", text: "你电话接通了怎么不说话 你别吓我", time: "10/16 01:00" },
      { sender: "other", text: "（对方撤回了一条消息）", time: "10/16 03:33" },
      { sender: "other", text: "我已经跟辅导员说了 你在哪", time: "10/16 08:00" },
      { sender: "other", text: "昨晚三点我好像听到你床那边有动静 我以为你回来了", time: "10/16 08:02" },
      { sender: "other", text: "但你床是空的", time: "10/16 08:02" },
      { sender: "other", text: "可能是我睡迷糊了", time: "10/16 08:03" },
      { sender: "other", text: "对了 你外套还在椅子上搭着 你昨晚穿的什么出去的", time: "10/16 08:20" },
    ],
  },
  {
    id: "official",
    name: "雾隐茶馆",
    avatar: "🍵",
    lastMsg: "《昨日霜降，宜饮老白茶》",
    time: "10/16",
    badge: 0,
    design: "10/16不是霜降(10/23)。公众号用节气暗号播报牌局结果。回收见#49。",
    messages: [
      { sender: "other", text: "【预约确认】苏静女士，您已成功预约 10月15日 21:00 品茶体验。\n地址：宽窄巷子西段 雾隐茶馆。\n请准时。过时不候。", time: "10/14 14:00" },
      { sender: "other", text: "【入馆须知】\n一、馆内禁止拍照；\n二、馆内禁止录音；\n三、入座后请勿中途离席；\n四、牌局开始，概不赊欠。\n感谢您的配合。", time: "10/14 14:01" },
      { sender: "other", text: "【到店提醒】苏静女士，您预约的时段即将开始，期待您的到来。", time: "10/15 20:55" },
      { sender: "other", text: "【今日茶讯】《昨日霜降，宜饮老白茶》\n\n霜降一过，茶性转温。本馆昨日特开老白茶一款，九位茶客，尽欢而散。\n\n（点击查看全文 → 页面不存在）", time: "10/16 07:00" },
    ],
  },
];

// ========== 小红书数据 ==========
interface XhsPost {
  user: string;
  avatar: string;
  title: string;
  content: string;
  likes: string;
  comments: Array<{ user: string; text: string }>;
  design: string;
  highlighted?: boolean;
}

const xhsPosts: XhsPost[] = [
  {
    user: "茶掌柜老陈",
    avatar: "🍵",
    title: "雾隐茶馆 · 在成都，喝茶是件老派的事",
    content: "藏身宽窄巷子深处的私人茶室。9 把古董紫砂壶，9 款精选茶品，每日限 9 位客人，预约制。茶有道，九为极。",
    likes: "326",
    design: "老陈回复'去了就知道了'→统一句式。回收见#32大众点评47条。没人说得出来感受。",
    comments: [
      { user: "成都闲人", text: "去过一次，茶是好茶，就是不知道怎么形容那个感觉，去了就知道了。" },
      { user: "茶掌柜老陈", text: "茶要慢慢品。" },
    ],
  },
  {
    user: "旅行的意义",
    avatar: "📷",
    title: "雾隐茶馆探店！这地方太有感觉了",
    content: "装修绝了！老茶馆的氛围感拉满。唯一遗憾的是晚上去的，没拍几张照（馆内不让拍）。里面有人在打牌，凑近看了一眼，牌面我只认识筒子。老板人很好，走的时候我随口说了句想留个纪念，他送了我一块老茶砖。",
    likes: "142",
    design: "两个陌生人梦到同一个座位→#23排期表'靠窗第二张桌'。茶砖是号牌。",
    comments: [
      { user: "爱吃火锅的猫", text: "姐妹你也收到茶砖了？？我放床头了，最近睡特别沉，就是总做同一个梦，梦里有人喊我打牌" },
      { user: "旅行的意义", text: "我也做这个梦！！你梦里坐在哪个位置" },
      { user: "爱吃火锅的猫", text: "靠窗第二张桌" },
      { user: "旅行的意义", text: "……我也是" },
      { user: "茶砖老张", text: "这砖闻着有股香味 别放床头 放客厅" },
    ],
  },
  {
    user: "成都茶馆爱好者",
    avatar: "🏮",
    title: "成都有家凌晨还营业的茶馆",
    content: "凌晨 2 点路过宽窄巷子，看到一家茶馆还亮着灯。数了一下，里面坐了八个人，都不说话，就听着洗牌的声音。站门口看了一会儿，里面有个大姐抬头冲我笑了一下，给我招手，我没敢进。有人知道这家店吗？",
    likes: "87",
    design: "'手不是她的'→#38'其魂入砖，其身处世'。身体在，里面不是原来的人。",
    comments: [
      { user: "老成都", text: "别进。那不是给你开的。" },
      { user: "好奇宝宝", text: "凌晨打牌 还给你招手 楼主命大" },
      { user: "成都茶馆爱好者", text: "说实话现在回想 她招手的动作特别慢 像是……不太熟练" },
      { user: "老成都", text: "手不是她的，当然不熟练。" },
    ],
  },
  {
    user: "匿名",
    avatar: "❓",
    title: "关于雾隐茶馆，我有一件事要说",
    content: "苏静是我们系的学姐。她 10 月 15 号晚上失联，学校已经报过警了。她失踪前去了一家茶馆，这事她跟谁都没细说。昨天我去她工位帮忙收东西，在她键盘底下发现一张打印纸，纸上只有一个网址，别的什么都没有。",
    likes: "203",
    highlighted: true,
    design: "打印下来压在键盘底下→#21备忘录'最重要的东西压在键盘底下'。她事先知道自己可能会忘。",
    comments: [
      { user: "路人甲", text: "报警了吗 给警察看了吗" },
      { user: "匿名", text: "给了 警察说网站本身没问题" },
      { user: "锦鲤保佑", text: "大数据别推我了 我害怕" },
    ],
  },
];

// ========== 手机状态栏 ==========
function StatusBar() {
  return (
    <div className="flex items-center justify-between px-6 pt-2 pb-1 text-[10px]" style={{ color: "#fff" }}>
      <span>21:47</span>
      <div className="flex items-center gap-1">
        <Signal className="w-3 h-3" />
        <Wifi className="w-3 h-3" />
        <Battery className="w-3.5 h-3.5" />
      </div>
    </div>
  );
}

function AppIcon({ icon: Icon, label, color, onClick, badge }: {
  icon: React.ElementType; label: string; color: string;
  onClick: () => void; badge?: string;
}) {
  return (
    <motion.button onClick={onClick} whileTap={{ scale: 0.9 }} className="flex flex-col items-center gap-1.5">
      <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: color }}>
        <Icon className="w-7 h-7" style={{ color: "#fff" }} />
        {badge && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{ background: "#fe2c55", color: "#fff" }}>{badge}</span>
        )}
      </div>
      <span className="text-[10px]" style={{ color: C.appLabel }}>{label}</span>
    </motion.button>
  );
}

// ========== 主组件 ==========
interface PhonePhaseProps {
  onComplete: () => void;
}

export default function PhonePhase({ onComplete }: PhonePhaseProps) {
  const [view, setView] = useState<AppView>("home");
  const [wechatView, setWechatView] = useState<WechatView>("list");
  const [browserOpening, setBrowserOpening] = useState(false);

  const handleOpenWebsite = () => {
    setBrowserOpening(true);
    setTimeout(onComplete, 1500);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at center, #1a1a2e 0%, #0a0a0f 70%)" }}
      exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
    >
      <div className="relative w-[375px] h-[740px] rounded-[40px] overflow-hidden shadow-2xl"
        style={{
          background: C.phoneBg,
          border: "3px solid #2a2a2a",
          boxShadow: "0 0 60px rgba(0,0,0,0.5), 0 0 120px rgba(30,30,60,0.3), inset 0 0 2px rgba(255,255,255,0.05)",
        }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[25px] bg-black rounded-b-2xl z-50" />
        <div className="h-full flex flex-col">
          <StatusBar />
          <div className="flex-1 relative overflow-hidden">
            <div className="absolute inset-0 flex flex-col">
             <AnimatePresence mode="wait">
            {view === "home" && (
              <HomeScreen
                key="home"
                onOpenWechat={() => setView("wechat")}
                onOpenXiaohongshu={() => setView("xiaohongshu")}
              />
            )}
            {view === "wechat" && (
              <WechatApp
                key="wechat"
                view={wechatView}
                setView={setWechatView}
                onBackToHome={() => { setWechatView("list"); setView("home"); }}
              />
            )}
            {view === "xiaohongshu" && (
              <XiaohongshuApp
                key="xiaohongshu"
                posts={xhsPosts}
                onBackToHome={() => setView("home")}
                onOpenWebsite={handleOpenWebsite}
              />
            )}
            </AnimatePresence>
            </div>
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.3)" }} />
        </div>
      </div>

      <AnimatePresence>
        {browserOpening && (
          <motion.div className="fixed inset-0 z-[250] flex items-center justify-center"
            style={{ background: "#1a1a1a" }}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            <div className="text-center">
              <motion.div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                style={{ background: "#3d2b1f" }}
                animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                <Globe className="w-8 h-8" style={{ color: "#c4a35a" }} />
              </motion.div>
              <motion.p className="text-sm" style={{ color: "#888" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                正在打开 wuyintea.cn...
              </motion.p>
              <motion.div className="mt-3 w-32 h-0.5 mx-auto rounded overflow-hidden" style={{ background: "#333" }}>
                <motion.div className="h-full" style={{ background: "#c4a35a" }}
                  initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.2 }} />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========== 主屏幕 ==========
function HomeScreen({ onOpenWechat, onOpenXiaohongshu }: {
  onOpenWechat: () => void; onOpenXiaohongshu: () => void;
}) {
  return (
    <motion.div className="flex-1 flex flex-col px-6 pt-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="text-center mb-6">
        <p className="text-[11px]" style={{ color: "#666" }}>10月18日 星期五</p>
        <p className="text-2xl font-light mt-1" style={{ color: "#fff" }}>21:47</p>
      </div>
      <div className="mb-6 px-3 py-2 rounded-full flex items-center gap-2 text-xs"
        style={{ background: "rgba(255,255,255,0.08)", color: "#555" }}>
        <span>搜索</span>
      </div>
      <div className="grid grid-cols-4 gap-y-6 gap-x-2">
        <AppIcon icon={MessageCircle} label="微信" color="#07c160" onClick={onOpenWechat} badge="3" />
        <AppIcon icon={Camera} label="小红书" color="#fe2c55" onClick={onOpenXiaohongshu} badge="6" />
        <AppIcon icon={BookOpen} label="备忘录" color="#f5a623" onClick={() => {}} />
        <AppIcon icon={Map} label="地图" color="#4a90d9" onClick={() => {}} />
        <AppIcon icon={Camera} label="相册" color="#34c759" onClick={() => {}} />
        <AppIcon icon={BookOpen} label="Notes" color="#ffcc00" onClick={() => {}} />
        <AppIcon icon={Heart} label="健康" color="#ff3b30" onClick={() => {}} />
        <AppIcon icon={Bell} label="提醒" color="#ff9500" onClick={() => {}} />
      </div>
      <motion.div className="mt-auto mb-6 text-center"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
        <p className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.25)" }}>
          数据恢复完成 · 苏静的iPhone<br />
          微信和小红书有未读消息
        </p>
      </motion.div>
    </motion.div>
  );
}

// ========== 微信应用 ==========
function WechatApp({ view, setView, onBackToHome }: {
  view: WechatView; setView: (v: WechatView) => void; onBackToHome: () => void;
}) {
  if (view !== "list") {
    const contact = contacts.find(c => c.id === view);
    if (!contact) return null;
    return (
      <ChatView
        contact={contact}
        onBack={() => setView("list")}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center px-4 py-3 shrink-0" style={{ background: "#1a1a1a", borderBottom: "1px solid #2a2a2a" }}>
        <button onClick={onBackToHome} className="mr-3">
          <ArrowLeft className="w-5 h-5" style={{ color: "#fff" }} />
        </button>
        <p className="text-base font-medium" style={{ color: "#fff" }}>微信</p>
      </div>

      <div className="flex-1 overflow-y-scroll min-h-0" style={{ background: "#0a0a0a" }}>
        {/* 搜索栏 */}
        <div className="px-4 py-2.5" style={{ background: "#1a1a1a" }}>
          <div className="px-3 py-1.5 rounded text-xs text-center" style={{ background: "rgba(255,255,255,0.06)", color: "#555" }}>
            搜索
          </div>
        </div>

        {/* 联系人列表 */}
        {contacts.map((c, i) => (
          <motion.button
            key={c.id}
            onClick={() => setView(c.id)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
          >
            <div className="w-11 h-11 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: "#2a2a2a" }}>{c.avatar}</div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <p className="text-sm" style={{ color: "#e0e0e0" }}>{c.name}</p>
                <span className="text-[10px] flex-shrink-0 ml-2" style={{ color: "#666" }}>{c.time}</span>
              </div>
              <p className="text-xs mt-0.5 truncate" style={{ color: "#888" }}>{c.lastMsg}</p>
            </div>
            {c.badge > 0 && (
              <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                style={{ background: "#fe2c55", color: "#fff" }}>{c.badge > 99 ? "99+" : c.badge}</div>
            )}
          </motion.button>
        ))}
      </div>

      {/* 底部导航 */}
      <div className="flex justify-around py-2 text-[10px]" style={{ background: "#1a1a1a", borderTop: "1px solid #2a2a2a", color: "#666" }}>
        <span style={{ color: "#07c160" }}>微信</span>
        <span>通讯录</span>
        <span>发现</span>
        <span>我</span>
      </div>
    </div>
  );
}

// ========== 聊天界面 ==========
function ChatView({ contact, onBack }: { contact: Contact; onBack: () => void }) {
  const hasInterrupted = contact.id === "xiaowen";
  const hasFake = contact.id === "xiaowen";

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* 顶栏 */}
      <div className="flex items-center px-4 py-2.5 shrink-0" style={{ background: "#1a1a1a", borderBottom: "1px solid #2a2a2a" }}>
        <button onClick={onBack} className="mr-3"><ArrowLeft className="w-5 h-5" style={{ color: "#fff" }} /></button>
        <p className="text-sm font-medium flex-1" style={{ color: "#fff" }}>{contact.name}</p>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-scroll min-h-0 px-4 py-3 flex flex-col gap-2" style={{ background: "#0a0a0a" }}>
        <div className="text-center mb-2">
          <span className="text-[10px] px-2 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "#555" }}>
            以下为数据恢复片段
          </span>
        </div>

        {contact.messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`flex ${msg.sender === "self" ? "justify-end" : "justify-start"}`}
          >
            <div className="max-w-[80%]">
              {msg.time && (
                <p className="text-[9px] mb-0.5 px-1" style={{ color: "#666", textAlign: msg.sender === "self" ? "right" : "left" }}>
                  {msg.time}
                </p>
              )}
              {msg.sender === "system" ? (
                <div className="text-center px-2 py-1 text-[10px] rounded" style={{ background: "rgba(254,44,85,0.1)", color: "#fe2c55" }}>
                  {msg.text}
                </div>
              ) : (
                <div
                  className="px-3 py-2 rounded-lg text-[13px] leading-relaxed whitespace-pre-line"
                  style={{
                    background: msg.sender === "self" ? C.wechatGreen : "#2a2a2a",
                    color: msg.sender === "self" ? "#fff" : "#e0e0e0",
                    borderRadius: msg.sender === "self" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                  }}>
                  {msg.text}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {/* 假消息警示（小雯对话） */}
        {hasFake && (
          <motion.div className="text-center mt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: contact.messages.length * 0.06 + 0.5 }}>
            <p className="text-[11px] leading-relaxed" style={{ color: "#666" }}>
              苏静最后提到了「小红书」...
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ========== 小红书应用 ==========
function XiaohongshuApp({ posts, onBackToHome, onOpenWebsite }: {
  posts: XhsPost[]; onBackToHome: () => void; onOpenWebsite: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* 顶栏 */}
      <div className="flex items-center px-4 py-2.5 shrink-0" style={{ background: "#fff", borderBottom: "1px solid #eee" }}>
        <button onClick={onBackToHome} className="mr-3">
          <ArrowLeft className="w-5 h-5" style={{ color: "#333" }} />
        </button>
        <div className="flex-1">
          <p className="text-sm font-bold" style={{ color: "#333" }}>搜索：雾隐茶馆</p>
          <p className="text-[10px]" style={{ color: "#999" }}>共找到 {posts.length} 篇笔记</p>
        </div>
      </div>

      {/* 帖子列表，可滚动 */}
      <div className="flex-1 overflow-y-scroll min-h-0" style={{ background: "#f8f8f8" }}>
        <div className="p-3 flex flex-col gap-3">
          {posts.map((post, i) => (
            <XhsNoteCard
              key={i}
              post={post}
              index={i}
              isLast={i === posts.length - 1}
              onOpenWebsite={onOpenWebsite}
            />
          ))}
          <div className="text-center py-4">
            <p className="text-[11px]" style={{ color: "#bbb" }}>—— 已加载全部搜索结果 ——</p>
            <p className="text-[10px] mt-0.5" style={{ color: "#ddd" }}>最后一篇帖子中有一个蓝色链接</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function XhsNoteCard({ post, index, isLast, onOpenWebsite }: {
  post: XhsPost; index: number; isLast: boolean; onOpenWebsite: () => void;
}) {
  return (
    <motion.div
      className="rounded-xl p-4 shadow-sm"
      style={{
        background: "#fff",
        border: post.highlighted ? "2px solid #fe2c55" : "1px solid transparent",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 }}
    >
      {/* 用户头像和名字 */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
          style={{ background: "#f0f0f0" }}>{post.avatar}</div>
        <div>
          <p className="text-xs font-medium" style={{ color: "#333" }}>{post.user}</p>
        </div>
      </div>

      {/* 标题和内容 */}
      <h3 className="text-sm font-bold mb-1.5" style={{ color: "#222" }}>{post.title}</h3>
      <p className="text-[12px] leading-relaxed mb-2" style={{ color: "#555" }}>{post.content}</p>

      {/* 链接按钮（仅第4篇帖子） */}
      {isLast && (
        <motion.button
          onClick={onOpenWebsite}
          whileTap={{ scale: 0.95 }}
          className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono mt-1 mb-2"
          style={{ background: "#f0f5ff", color: "#1a73e8", border: "1px dashed #1a73e8" }}
        >
          🔗 wuyintea.cn
        </motion.button>
      )}

      {isLast && (
        <p className="text-[10px] mb-2" style={{ color: "#999" }}>
          我点进去看了，就是那家茶馆的官网，看着挺正常的……但一个研究生，为什么要把一个茶馆官网打印下来压在键盘底下？
        </p>
      )}

      {/* 点赞 */}
      <div className="flex items-center gap-1 mb-2">
        <Heart className="w-3.5 h-3.5" style={{ color: "#fe2c55" }} fill="#fe2c55" />
        <span className="text-[11px]" style={{ color: "#999" }}>{post.likes}</span>
      </div>

      {/* 评论 */}
      {post.comments.length > 0 && (
        <div className="rounded-lg px-3 py-2" style={{ background: "#f8f8f8" }}>
          {post.comments.map((c, ci) => (
            <div key={ci} className={`${ci > 0 ? "mt-1.5 pt-1.5" : ""}`}
              style={ci > 0 ? { borderTop: "1px solid #eee" } : {}}>
              <span className="text-[10px] font-medium" style={{ color: "#333" }}>{c.user}：</span>
              <span className="text-[10px]" style={{ color: "#666" }}>{c.text}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
