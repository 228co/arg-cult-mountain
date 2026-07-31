import type { Photo } from "@/types/game";

export const photos: Photo[] = [
  {
    id: "photo_1",
    url: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Mountain+landscape+with+pine+trees%2C+clear+blue+sky%2C+hiking+trail+visible%2C+photorealistic+daytime&image_size=landscape_16_9",
    thumbnail: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Mountain+landscape+with+pine+trees%2C+clear+blue+sky%2C+hiking+trail+visible%2C+photorealistic+daytime&image_size=square_hd",
    caption: "青云山入口，天气不错",
    gps: { lat: 30.847, lng: 110.358 },
    timestamp: "2024-09-14 08:15",
  },
  {
    id: "photo_2",
    url: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Geological+rock+formations+on+a+mountainside%2C+layered+strata%2C+scientific+expedition%2C+photorealistic&image_size=landscape_16_9",
    thumbnail: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Geological+rock+formations+on+a+mountainside%2C+layered+strata%2C+scientific+expedition%2C+photorealistic&image_size=square_hd",
    caption: "北坡地层构造，很典型",
    gps: { lat: 30.855, lng: 110.362 },
    timestamp: "2024-09-14 11:30",
  },
  {
    id: "photo_3",
    url: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Small+mountain+village+with+old+stone+houses%2C+foggy+atmosphere%2C+remote+Chinese+village%2C+photorealistic&image_size=landscape_16_9",
    thumbnail: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Small+mountain+village+with+old+stone+houses%2C+foggy+atmosphere%2C+remote+Chinese+village%2C+photorealistic&image_size=square_hd",
    caption: "青云村，今晚住这里",
    gps: { lat: 30.843, lng: 110.350 },
    timestamp: "2024-09-14 16:20",
  },
  // 夜间照片 - Phase 1 解锁
  {
    id: "photo_night",
    url: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Dark+mountain+forest+at+night%2C+distant+fire+glow+visible+between+trees%2C+eerie+atmosphere%2C+photorealistic+low+light&image_size=landscape_16_9",
    thumbnail: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Dark+mountain+forest+at+night%2C+distant+fire+glow+visible+between+trees%2C+eerie+atmosphere%2C+photorealistic+low+light&image_size=square_hd",
    caption: "远处有火光……这个时间不应该有人在山上",
    gps: { lat: 30.861, lng: 110.368 },
    timestamp: "2024-09-14 23:45",
    unlockCondition: "unlock_photo_night",
    hiddenNote: "火光的排列方式不对，不是篝火，而是一个圆形……像是某种仪式",
  },
  // 符号照片 - Phase 1 解锁
  {
    id: "photo_symbols",
    url: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Ancient+cult+symbols+carved+on+a+dark+rock+surface%2C+geometric+circular+patterns%2C+eerie+mountain+setting%2C+photorealistic+close-up&image_size=square_hd",
    thumbnail: "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=Ancient+cult+symbols+carved+on+a+dark+rock+surface%2C+geometric+circular+patterns%2C+eerie+mountain+setting%2C+photorealistic+close-up&image_size=square_hd",
    caption: "山谷岩石上的刻痕，不是自然形成的",
    gps: { lat: 30.859, lng: 110.370 },
    timestamp: "2024-09-14 19:15",
    unlockCondition: "phase1_start",
    hiddenNote: "符号排列对应北坡地形，中心指向山谷深处的一个点",
  },
];
