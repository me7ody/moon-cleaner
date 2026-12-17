export type EquipmentSlot = 'handle' | 'bristle' | 'paste';

export interface EquipmentItem {
  id: string;
  slot: EquipmentSlot;
  name: string;
  cost: number;
  speedBonus: number;
  radiusBonus: number;
  powerBonus: number;
  coinBonus: number;
  cooldownReduction: number;
  visual: {
    primaryHex: string;
    accentHex: string;
    roughness: number;
    metalness: number;
    foamHex?: string;
  };
}

export interface AbilityDef {
  id: 'foamWave' | 'sonicPulse' | 'lowGDash' | 'starlightBeam';
  key: '1' | '2' | '3' | '4';
  name: string;
  shortName: string;
  cooldown: number;
  duration: number;
  accentHex: string;
}

export type RelicRarity = '普通' | '罕见' | '稀有' | '传说';

export type TreasureVisualKind =
  | 'crystal'
  | 'capsule'
  | 'orb'
  | 'chalice'
  | 'star'
  | 'scroll'
  | 'prism'
  | 'flora'
  | 'relicBox'
  | 'crown';

export type RelicIconKind =
  | 'cookie'
  | 'pestle'
  | 'mint'
  | 'stool'
  | 'boba'
  | 'branch'
  | 'paw'
  | 'cassette'
  | 'golf'
  | 'lantern'
  | 'rubberduck'
  | 'ticket'
  | 'compass'
  | 'umbrella'
  | 'teacup'
  | 'key'
  | 'camera'
  | 'hourglass'
  | 'musicbox'
  | 'bottle'
  | 'stamp'
  | 'feather'
  | 'crown'
  | 'slipper'
  | 'crystal'
  | 'meteorite'
  | 'moonstone'
  | 'astrolabe'
  | 'prism'
  | 'scroll'
  | 'chalice'
  | 'bell'
  | 'coinpouch'
  | 'telescope'
  | 'orb'
  | 'potion'
  | 'ribbon'
  | 'medal'
  | 'mirror'
  | 'bonsai'
  | 'capsule';

export interface RelicBonusEffect {
  integrityDelta?: number;
  buffType?: 'speed' | 'power' | 'coins';
  buffDuration?: number;
  cleanBurstRadius?: number;
}

export interface RelicDef {
  id: string;
  name: string;
  rarity: RelicRarity;
  lat: number;
  lon: number;
  iconKind: RelicIconKind;
  visualKind: TreasureVisualKind;
  accentHex: string;
  localLore: string;
  collectFeedback: string;
  coinReward: number;
  bonusEffect?: RelicBonusEffect;
}

export interface EntityCodexDef {
  id: 'bunny' | 'urchin' | 'geyser';
  name: string;
  tag: string;
  counterShort: string;
  accentHex: string;
}

export type EventSceneKind =
  | 'telescope'
  | 'rabbit'
  | 'solar'
  | 'rover'
  | 'meteor'
  | 'ufo'
  | 'cat'
  | 'balloon'
  | 'rainbow'
  | 'capsule'
  | 'comet'
  | 'eclipse'
  | 'aurora'
  | 'treasure'
  | 'astronaut'
  | 'music'
  | 'crater'
  | 'satellite'
  | 'lanterns'
  | 'crystal';

export interface RandomEventChoice {
  id: string;
  label: string;
  badges: string[];
  effect: {
    coinsDelta?: number;
    integrityDelta?: number;
    buffType?: 'speed' | 'power' | 'coins';
    buffDuration?: number;
    cleanBurstRadius?: number;
    calmHazards?: boolean;
    spawnTreasure?: boolean;
  };
}

export interface RandomEventDef {
  id: string;
  title: string;
  scene: string;
  sceneKind: EventSceneKind;
  choices: RandomEventChoice[];
}

export interface RandomTreasureReward {
  kind: 'coins' | 'giantFoam' | 'repair' | 'powerBuff';
  title: string;
  coins?: number;
}

export const EQUIPMENT_CATALOG: EquipmentItem[] = [
  // Handles
  {
    id: 'handle-apollo',
    slot: 'handle',
    name: '经典白柄牙刷',
    cost: 0,
    speedBonus: 0,
    radiusBonus: 0,
    powerBonus: 0,
    coinBonus: 0,
    cooldownReduction: 0,
    visual: { primaryHex: '#f1f5f9', accentHex: '#38bdf8', roughness: 0.42, metalness: 0.08 },
  },
  {
    id: 'handle-bamboo',
    slot: 'handle',
    name: '原木竹柄牙刷',
    cost: 90,
    speedBonus: 0.16,
    radiusBonus: 0.12,
    powerBonus: 0.1,
    coinBonus: 0.15,
    cooldownReduction: 0.08,
    visual: { primaryHex: '#d6a972', accentHex: '#fef3c7', roughness: 0.65, metalness: 0.02 },
  },
  {
    id: 'handle-titanium',
    slot: 'handle',
    name: '钛银轻羽牙刷',
    cost: 160,
    speedBonus: 0.28,
    radiusBonus: 0.14,
    powerBonus: 0.18,
    coinBonus: 0.15,
    cooldownReduction: 0.18,
    visual: { primaryHex: '#cbd5e1', accentHex: '#f59e0b', roughness: 0.22, metalness: 0.85 },
  },
  {
    id: 'handle-jade',
    slot: 'handle',
    name: '广寒翠玉牙刷',
    cost: 280,
    speedBonus: 0.24,
    radiusBonus: 0.34,
    powerBonus: 0.28,
    coinBonus: 0.35,
    cooldownReduction: 0.16,
    visual: { primaryHex: '#86efac', accentHex: '#fef08a', roughness: 0.18, metalness: 0.26 },
  },
  {
    id: 'handle-quantum',
    slot: 'handle',
    name: '星夜曜黑牙刷',
    cost: 420,
    speedBonus: 0.38,
    radiusBonus: 0.38,
    powerBonus: 0.45,
    coinBonus: 0.5,
    cooldownReduction: 0.28,
    visual: { primaryHex: '#1e293b', accentHex: '#22d3ee', roughness: 0.16, metalness: 0.9 },
  },

  // Bristles
  {
    id: 'bristle-soft',
    slot: 'bristle',
    name: '云朵软毛',
    cost: 0,
    speedBonus: 0,
    radiusBonus: 0,
    powerBonus: 0,
    coinBonus: 0,
    cooldownReduction: 0,
    visual: { primaryHex: '#e0f2fe', accentHex: '#38bdf8', roughness: 0.72, metalness: 0.0 },
  },
  {
    id: 'bristle-carbon',
    slot: 'bristle',
    name: '备长炭硬毛',
    cost: 140,
    speedBonus: 0.06,
    radiusBonus: 0.14,
    powerBonus: 0.55,
    coinBonus: 0.12,
    cooldownReduction: 0,
    visual: { primaryHex: '#334155', accentHex: '#fb923c', roughness: 0.65, metalness: 0.22 },
  },
  {
    id: 'bristle-silver',
    slot: 'bristle',
    name: '银离子宽幅毛',
    cost: 280,
    speedBonus: 0.14,
    radiusBonus: 0.38,
    powerBonus: 0.38,
    coinBonus: 0.28,
    cooldownReduction: 0.12,
    visual: { primaryHex: '#bae6fd', accentHex: '#f8fafc', roughness: 0.28, metalness: 0.65 },
  },

  // Toothpastes
  {
    id: 'paste-mint',
    slot: 'paste',
    name: '冰爽薄荷膏',
    cost: 0,
    speedBonus: 0,
    radiusBonus: 0,
    powerBonus: 0,
    coinBonus: 0,
    cooldownReduction: 0,
    visual: { primaryHex: '#5eead4', accentHex: '#99f6e4', roughness: 0.24, metalness: 0.0, foamHex: '#7ef3dc' },
  },
  {
    id: 'paste-seasalt',
    slot: 'paste',
    name: '海盐绵密膏',
    cost: 130,
    speedBonus: 0.08,
    radiusBonus: 0.26,
    powerBonus: 0.2,
    coinBonus: 0.18,
    cooldownReduction: 0.15,
    visual: { primaryHex: '#7dd3fc', accentHex: '#e0f2fe', roughness: 0.2, metalness: 0.05, foamHex: '#9bdcff' },
  },
  {
    id: 'paste-peach',
    slot: 'paste',
    name: '白桃气泡膏',
    cost: 200,
    speedBonus: 0.16,
    radiusBonus: 0.22,
    powerBonus: 0.24,
    coinBonus: 0.32,
    cooldownReduction: 0.14,
    visual: { primaryHex: '#fda4af', accentHex: '#ffe4e6', roughness: 0.2, metalness: 0.05, foamHex: '#fecdd3' },
  },
  {
    id: 'paste-osmanthus',
    slot: 'paste',
    name: '月桂金辉膏',
    cost: 290,
    speedBonus: 0.12,
    radiusBonus: 0.2,
    powerBonus: 0.3,
    coinBonus: 0.6,
    cooldownReduction: 0.12,
    visual: { primaryHex: '#fcd34d', accentHex: '#fef3c7', roughness: 0.18, metalness: 0.15, foamHex: '#fde68a' },
  },
];

export const ABILITIES: AbilityDef[] = [
  { id: 'foamWave', key: '1', name: '薄荷泡沫浪', shortName: '薄荷泡', cooldown: 10, duration: 1.4, accentHex: '#5eead4' },
  { id: 'sonicPulse', key: '2', name: '高频声波震', shortName: '声波震', cooldown: 14, duration: 6, accentHex: '#38bdf8' },
  { id: 'lowGDash', key: '3', name: '低重力滑冲', shortName: '滑冲', cooldown: 4, duration: 0.75, accentHex: '#fbbf24' },
  { id: 'starlightBeam', key: '4', name: '星光净尘束', shortName: '星光束', cooldown: 16, duration: 2.2, accentHex: '#f9a8d4' },
];

export const RELIC_CATALOG: RelicDef[] = [
  // ==================== 原有 24 件经典月球遗物 ====================
  {
    id: 'relic-cookie',
    name: '1969半块曲奇',
    rarity: '普通',
    lat: 0.24,
    lon: 0.36,
    iconKind: 'cookie',
    visualKind: 'relicBox',
    accentHex: '#f59e0b',
    localLore: '真空里存了半个世纪，咬下去依然嘎嘣脆。',
    collectFeedback: '酥脆的奶油香气散开，刷柄都更有干劲了！',
    coinReward: 45,
  },
  {
    id: 'relic-pestle',
    name: '玉兔备用药杵',
    rarity: '传说',
    lat: 0.55,
    lon: -1.12,
    iconKind: 'pestle',
    visualKind: 'chalice',
    accentHex: '#34d399',
    localLore: '刻着广寒宫编号，握柄带着桂花薄荷香。',
    collectFeedback: '玉杵轻叩月面发出清响，刷力瞬间飙升！',
    coinReward: 120,
    bonusEffect: { buffType: 'power', buffDuration: 8 },
  },
  {
    id: 'relic-mint',
    name: '外星薄荷糖盒',
    rarity: '罕见',
    lat: -0.32,
    lon: 1.32,
    iconKind: 'mint',
    visualKind: 'capsule',
    accentHex: '#2dd4bf',
    localLore: '摇一摇里面还有两颗会发光的糖。',
    collectFeedback: '冰凉薄荷雾气涌出，顺手净亮了一圈月尘！',
    coinReward: 65,
    bonusEffect: { cleanBurstRadius: 1.4 },
  },
  {
    id: 'relic-stool',
    name: '观星折叠板凳',
    rarity: '普通',
    lat: -0.58,
    lon: -0.52,
    iconKind: 'stool',
    visualKind: 'relicBox',
    accentHex: '#60a5fa',
    localLore: '环形山最佳看地球机位专用马扎。',
    collectFeedback: '擦掉铝管上的灰，折痕里闪过一丝地球蓝光。',
    coinReward: 45,
  },
  {
    id: 'relic-boba',
    name: '失重珍珠奶茶',
    rarity: '罕见',
    lat: 0.12,
    lon: 2.28,
    iconKind: 'boba',
    visualKind: 'chalice',
    accentHex: '#fbbf24',
    localLore: '黑糖珍珠全都飘在杯盖下面。',
    collectFeedback: '吸溜一口失重波霸，移动脚步都轻快起来！',
    coinReward: 70,
    bonusEffect: { buffType: 'speed', buffDuration: 7 },
  },
  {
    id: 'relic-branch',
    name: '古月桂落花枝',
    rarity: '传说',
    lat: 0.88,
    lon: 1.95,
    iconKind: 'branch',
    visualKind: 'flora',
    accentHex: '#fde047',
    localLore: '轻轻一抖就飘落细碎的银色星粉。',
    collectFeedback: '金色桂花雨漫天飘落，双倍好运护体！',
    coinReward: 135,
    bonusEffect: { buffType: 'coins', buffDuration: 10 },
  },
  {
    id: 'relic-paw',
    name: '橘猫肉垫石板',
    rarity: '罕见',
    lat: -0.18,
    lon: -2.15,
    iconKind: 'paw',
    visualKind: 'scroll',
    accentHex: '#fb923c',
    localLore: '月壤上四枚圆滚滚的神秘猫脚印。',
    collectFeedback: '似乎听见了远处的呼噜声，刷毛状态焕然一新！',
    coinReward: 70,
    bonusEffect: { integrityDelta: 1 },
  },
  {
    id: 'relic-cassette',
    name: '月面迪斯科磁带',
    rarity: '普通',
    lat: 0.62,
    lon: -2.65,
    iconKind: 'cassette',
    visualKind: 'relicBox',
    accentHex: '#818cf8',
    localLore: 'B面全是前任清洁员的吐槽录音。',
    collectFeedback: '磁带卷轮转起复古节拍，踩着鼓点刷月面！',
    coinReward: 50,
  },
  {
    id: 'relic-golf',
    name: '六号高尔夫球',
    rarity: '普通',
    lat: -0.78,
    lon: 0.72,
    iconKind: 'golf',
    visualKind: 'orb',
    accentHex: '#e2e8f0',
    localLore: '号称挥出两公里，其实滚进了旁边小坑。',
    collectFeedback: '把球坑刷得雪白，打出一个标准月面小鸟球！',
    coinReward: 50,
  },
  {
    id: 'relic-lantern',
    name: '中秋微型玉灯',
    rarity: '传说',
    lat: -0.66,
    lon: 2.68,
    iconKind: 'lantern',
    visualKind: 'orb',
    accentHex: '#fb7185',
    localLore: '每逢满月便会自动泛起暖黄柔光。',
    collectFeedback: '玉灯点亮环形山夜空，暖光照散了周遭灰霾！',
    coinReward: 130,
    bonusEffect: { cleanBurstRadius: 1.8 },
  },
  {
    id: 'relic-rubberduck',
    name: '宇航小黄鸭',
    rarity: '罕见',
    lat: 0.36,
    lon: -0.05,
    iconKind: 'rubberduck',
    visualKind: 'orb',
    accentHex: '#facc15',
    localLore: '戴着迷你头盔，捏一下会冒气泡。',
    collectFeedback: '嘎叽一声冒出一串七彩泡沫，心情瞬间晴朗！',
    coinReward: 75,
    bonusEffect: { cleanBurstRadius: 1.3 },
  },
  {
    id: 'relic-ticket',
    name: '单程月球车票',
    rarity: '普通',
    lat: -0.45,
    lon: -1.48,
    iconKind: 'ticket',
    visualKind: 'scroll',
    accentHex: '#38bdf8',
    localLore: '背面写着：刷干净月亮换返程票。',
    collectFeedback: '票根背面浮现出隐形邮戳：今日清洁干劲 +100%！',
    coinReward: 55,
  },
  {
    id: 'relic-compass',
    name: '失灵星海罗盘',
    rarity: '罕见',
    lat: 0.05,
    lon: -0.75,
    iconKind: 'compass',
    visualKind: 'prism',
    accentHex: '#f59e0b',
    localLore: '指针永远只指向最脏的那块月尘。',
    collectFeedback: '磁针咔哒校准，替你锁定了周边顽固尘埃！',
    coinReward: 70,
  },
  {
    id: 'relic-umbrella',
    name: '防陨石小花伞',
    rarity: '普通',
    lat: -0.12,
    lon: 0.78,
    iconKind: 'umbrella',
    visualKind: 'flora',
    accentHex: '#f472b6',
    localLore: '挡不住大陨石，但很适合遮太阳风。',
    collectFeedback: '撑开粉色伞面转一圈，微尘全被弹飞啦！',
    coinReward: 50,
  },
  {
    id: 'relic-teacup',
    name: '广寒青瓷茶盏',
    rarity: '传说',
    lat: 0.78,
    lon: -0.35,
    iconKind: 'teacup',
    visualKind: 'chalice',
    accentHex: '#2dd4bf',
    localLore: '杯底还凝着一圈银白色的月露。',
    collectFeedback: '轻啜一口清冽月露，受损刷毛悄然舒展复原！',
    coinReward: 125,
    bonusEffect: { integrityDelta: 2 },
  },
  {
    id: 'relic-key',
    name: '环形山铜钥匙',
    rarity: '罕见',
    lat: -0.82,
    lon: -1.95,
    iconKind: 'key',
    visualKind: 'star',
    accentHex: '#fbbf24',
    localLore: '不知道哪座月面小屋掉的备用钥匙。',
    collectFeedback: '铜齿闪着温柔金光，似乎开启了月面的隐藏财运！',
    coinReward: 75,
  },
  {
    id: 'relic-camera',
    name: '胶片拍立得',
    rarity: '罕见',
    lat: 0.48,
    lon: 1.15,
    iconKind: 'camera',
    visualKind: 'relicBox',
    accentHex: '#60a5fa',
    localLore: '吐出半张地球刚升起时的蓝白合影。',
    collectFeedback: '闪光灯咔嚓一闪，定格了你与干净月面的合影！',
    coinReward: 80,
  },
  {
    id: 'relic-hourglass',
    name: '月尘微缩沙漏',
    rarity: '传说',
    lat: -0.42,
    lon: 2.02,
    iconKind: 'hourglass',
    visualKind: 'prism',
    accentHex: '#c084fc',
    localLore: '低重力下，沙粒慢悠悠漂浮着下落。',
    collectFeedback: '时间流速仿佛放慢了半拍，刷洗速度骤增！',
    coinReward: 130,
    bonusEffect: { buffType: 'speed', buffDuration: 9 },
  },
  {
    id: 'relic-musicbox',
    name: '八音盒发条星',
    rarity: '罕见',
    lat: 0.28,
    lon: -1.85,
    iconKind: 'musicbox',
    visualKind: 'star',
    accentHex: '#a78bfa',
    localLore: '虽然真空没声音，但齿轮依然欢快转动。',
    collectFeedback: '星形发条嗡嗡共振，抖落了一片银白星尘！',
    coinReward: 75,
  },
  {
    id: 'relic-bottle',
    name: '地球漂流瓶',
    rarity: '普通',
    lat: -0.25,
    lon: -0.18,
    iconKind: 'bottle',
    visualKind: 'capsule',
    accentHex: '#38bdf8',
    localLore: '里面卷着一张画着笑脸的纸条。',
    collectFeedback: '瓶塞啵地弹开，地球小朋友祝你刷月愉快！',
    coinReward: 55,
  },
  {
    id: 'relic-stamp',
    name: '静海纪念邮票',
    rarity: '普通',
    lat: 0.95,
    lon: 0.65,
    iconKind: 'stamp',
    visualKind: 'scroll',
    accentHex: '#fb7185',
    localLore: '边角沾着一点闪亮的钛白星粉。',
    collectFeedback: '盖上静海清洁认证章，收益账本喜添一笔！',
    coinReward: 50,
  },
  {
    id: 'relic-feather',
    name: '失重银鹊羽',
    rarity: '传说',
    lat: -0.92,
    lon: 1.42,
    iconKind: 'feather',
    visualKind: 'flora',
    accentHex: '#bae6fd',
    localLore: '和铁锤一起下落时同时落地的传奇羽毛。',
    collectFeedback: '银羽轻拂刷柄，整根牙刷轻盈如燕！',
    coinReward: 135,
    bonusEffect: { buffType: 'speed', buffDuration: 10 },
  },
  {
    id: 'relic-crown',
    name: '纸折洁癖皇冠',
    rarity: '罕见',
    lat: 0.14,
    lon: -2.95,
    iconKind: 'crown',
    visualKind: 'crown',
    accentHex: '#facc15',
    localLore: '月球偷偷给自己叠的闪亮小王冠。',
    collectFeedback: '戴上银箔王冠，你是今晚当之无愧的洁净之王！',
    coinReward: 80,
  },
  {
    id: 'relic-slipper',
    name: '毛绒兔耳拖鞋',
    rarity: '普通',
    lat: -0.68,
    lon: -2.85,
    iconKind: 'slipper',
    visualKind: 'relicBox',
    accentHex: '#fda4af',
    localLore: '只找到左脚，右脚大概还在背面。',
    collectFeedback: '拍松软绵绵的兔耳朵，摸起来比云朵还舒服！',
    coinReward: 55,
  },

  // ==================== 新增 50 个稀有月球宝物 ====================
  {
    id: 'relic-frost-moonstone',
    name: '寒霜月长石簇',
    rarity: '稀有',
    lat: 1.29,
    lon: 0.35,
    iconKind: 'crystal',
    visualKind: 'crystal',
    accentHex: '#67e8f9',
    localLore: '生长在北极永久阴影带的冰蓝晶簇，映出淡紫晕光。',
    collectFeedback: '寒霜晶簇折射清辉，周围积尘瞬间冰融瓦解！',
    coinReward: 105,
    bonusEffect: { cleanBurstRadius: 1.5 },
  },
  {
    id: 'relic-prism-halo',
    name: '虹彩静海棱镜',
    rarity: '稀有',
    lat: 1.27,
    lon: 2.75,
    iconKind: 'prism',
    visualKind: 'prism',
    accentHex: '#c084fc',
    localLore: '把微弱星光拆成七色光谱的天然月岩三角体。',
    collectFeedback: '七道彩虹射线横扫月表，洁净感拉满！',
    coinReward: 110,
    bonusEffect: { buffType: 'power', buffDuration: 7 },
  },
  {
    id: 'relic-helium-core',
    name: '氦三浓缩晶核',
    rarity: '传说',
    lat: 1.25,
    lon: -1.13,
    iconKind: 'orb',
    visualKind: 'orb',
    accentHex: '#38bdf8',
    localLore: '封存着高纯度月壤聚变能量的蓝金双环宝珠。',
    collectFeedback: '氦三核心嗡鸣共鸣，超强脉冲席卷整片环形山！',
    coinReward: 165,
    bonusEffect: { buffType: 'power', buffDuration: 10, cleanBurstRadius: 1.8 },
  },
  {
    id: 'relic-apollo-seal',
    name: '鹰海登月金徽',
    rarity: '传说',
    lat: 1.24,
    lon: 1.27,
    iconKind: 'medal',
    visualKind: 'crown',
    accentHex: '#fbbf24',
    localLore: '沉睡在尘埃下的纯金鹰翼纪念章，纹路纤毫毕现。',
    collectFeedback: '擦亮传世金徽的瞬间，星海为你奏响胜利号角！',
    coinReward: 175,
    bonusEffect: { buffType: 'coins', buffDuration: 12 },
  },
  {
    id: 'relic-obsidian-bell',
    name: '玄曜寂静风铃',
    rarity: '稀有',
    lat: 1.22,
    lon: -2.62,
    iconKind: 'bell',
    visualKind: 'chalice',
    accentHex: '#818cf8',
    localLore: '由黑曜陨石雕成的铃铛，靠月震传递无声涟漪。',
    collectFeedback: '无声振波荡开微尘，静海瞬间清爽透亮！',
    coinReward: 98,
  },
  {
    id: 'relic-jade-osmanthus',
    name: '碧玉月桂盆景',
    rarity: '传说',
    lat: 1.05,
    lon: -0.43,
    iconKind: 'bonsai',
    visualKind: 'flora',
    accentHex: '#4ade80',
    localLore: '在无氧瓶中永不凋零的翡翠桂树，枝头挂着露珠。',
    collectFeedback: '盎然生机注入刷毛，受损刷头瞬间恢复饱满！',
    coinReward: 155,
    bonusEffect: { integrityDelta: 2 },
  },
  {
    id: 'relic-starlight-astrolabe',
    name: '银河黄铜星盘',
    rarity: '稀有',
    lat: 1.03,
    lon: -1.92,
    iconKind: 'astrolabe',
    visualKind: 'orb',
    accentHex: '#facc15',
    localLore: '三层同心齿轮仍在精准追踪猎户座与地球轨道。',
    collectFeedback: '星盘齿轮咬合转动，精准指引前方财富宝藏！',
    coinReward: 112,
    bonusEffect: { buffType: 'coins', buffDuration: 8 },
  },
  {
    id: 'relic-silver-mirror',
    name: '广寒水银明镜',
    rarity: '稀有',
    lat: 0.94,
    lon: -3.05,
    iconKind: 'mirror',
    visualKind: 'prism',
    accentHex: '#e2e8f0',
    localLore: '打磨到极致的月银反射镜，连发丝都能照得一清二楚。',
    collectFeedback: '镜面反射出耀眼银光，强迫症看了直呼极度舒适！',
    coinReward: 100,
    bonusEffect: { cleanBurstRadius: 1.4 },
  },
  {
    id: 'relic-nebula-potion',
    name: '星云气泡魔药',
    rarity: '稀有',
    lat: 0.9,
    lon: 2.67,
    iconKind: 'potion',
    visualKind: 'capsule',
    accentHex: '#e879f9',
    localLore: '摇晃后会翻涌出紫罗兰色微米泡泡的炼金玻璃瓶。',
    collectFeedback: '把魔药滴在牙膏上，泡沫瞬间变得蓬松闪耀！',
    coinReward: 108,
    bonusEffect: { buffType: 'speed', buffDuration: 8 },
  },
  {
    id: 'relic-comet-scroll',
    name: '哈雷彗尾羊皮卷',
    rarity: '稀有',
    lat: 0.89,
    lon: -1.22,
    iconKind: 'scroll',
    visualKind: 'scroll',
    accentHex: '#7dd3fc',
    localLore: '记录着公元前以来每次彗星掠过月球时的涂鸦笔记。',
    collectFeedback: '古卷记载着失传的省力刷法，挥刷轻快倍增！',
    coinReward: 95,
    bonusEffect: { buffType: 'speed', buffDuration: 7 },
  },
  {
    id: 'relic-titanium-meteorite',
    name: '天外钛金陨铁',
    rarity: '罕见',
    lat: 0.89,
    lon: 1.18,
    iconKind: 'meteorite',
    visualKind: 'crystal',
    accentHex: '#94a3b8',
    localLore: '断面布满神秘维斯台登纹路的星际金属块。',
    collectFeedback: '金属表面擦出镜面光泽，沉甸甸的质感超安心！',
    coinReward: 82,
  },
  {
    id: 'relic-golden-chalice',
    name: '静海晨露金爵',
    rarity: '传说',
    lat: 0.82,
    lon: -2.35,
    iconKind: 'chalice',
    visualKind: 'chalice',
    accentHex: '#fbbf24',
    localLore: '杯身雕满十二月相的纯金高脚杯，盛着一泓清辉。',
    collectFeedback: '金爵倾泻星辉甘霖，整片月尘都被洗礼洁净！',
    coinReward: 160,
    bonusEffect: { cleanBurstRadius: 2.0, integrityDelta: 1 },
  },
  {
    id: 'relic-orbit-ribbon',
    name: '航天丝绒绶带',
    rarity: '罕见',
    lat: 0.81,
    lon: 0.05,
    iconKind: 'ribbon',
    visualKind: 'scroll',
    accentHex: '#fb7185',
    localLore: '第一届“让月亮发光”志愿大扫除的纪念锦带。',
    collectFeedback: '系上荣誉红丝带，清洁使命感瞬间翻倍！',
    coinReward: 78,
  },
  {
    id: 'relic-mint-geode',
    name: '薄荷盐晶洞窟石',
    rarity: '稀有',
    lat: 0.71,
    lon: -1.65,
    iconKind: 'crystal',
    visualKind: 'crystal',
    accentHex: '#5eead4',
    localLore: '敲开灰扑扑的石壳后，里面全是清凉透亮的碧绿水晶。',
    collectFeedback: '晶洞释放出冰爽薄荷香气，周围灰垢一扫而空！',
    coinReward: 105,
    bonusEffect: { cleanBurstRadius: 1.6 },
  },
  {
    id: 'relic-crater-coinpouch',
    name: '月兔私房钱袋',
    rarity: '稀有',
    lat: 0.69,
    lon: -0.73,
    iconKind: 'coinpouch',
    visualKind: 'relicBox',
    accentHex: '#f59e0b',
    localLore: '绣着胡萝卜暗纹的鼓囊囊丝绸袋，叮当作响。',
    collectFeedback: '沉甸甸的金币满溢而出，财源滚滚来啦！',
    coinReward: 135,
    bonusEffect: { buffType: 'coins', buffDuration: 8 },
  },
  {
    id: 'relic-mini-telescope',
    name: '黄铜迷你单筒镜',
    rarity: '罕见',
    lat: 0.68,
    lon: 1.67,
    iconKind: 'telescope',
    visualKind: 'capsule',
    accentHex: '#d97706',
    localLore: '能看清地球上哪座城市今晚灯火最亮的小巧望远镜。',
    collectFeedback: '擦净镜片望向故乡，心里暖烘烘的！',
    coinReward: 84,
  },
  {
    id: 'relic-aurora-orb',
    name: '极光凝萃玻璃球',
    rarity: '传说',
    lat: 0.62,
    lon: 0.53,
    iconKind: 'orb',
    visualKind: 'orb',
    accentHex: '#34d399',
    localLore: '内部永远流动着翡翠色极光绸带的悬浮水晶球。',
    collectFeedback: '极光涟漪炸开，刷痕闪烁起梦幻的绿宝石光泽！',
    coinReward: 158,
    bonusEffect: { buffType: 'power', buffDuration: 10 },
  },
  {
    id: 'relic-moonstone-heart',
    name: '澄澈月光心形石',
    rarity: '稀有',
    lat: 0.61,
    lon: 2.93,
    iconKind: 'moonstone',
    visualKind: 'crystal',
    accentHex: '#f472b6',
    localLore: '在陨石撞击瞬间熔融凝结出的天然淡粉心形宝石。',
    collectFeedback: '月亮偷偷比了个心，刷毛韧性恢复 +1！',
    coinReward: 110,
    bonusEffect: { integrityDelta: 1 },
  },
  {
    id: 'relic-stellar-crown',
    name: '星环银丝冠冕',
    rarity: '传说',
    lat: 0.58,
    lon: 2.37,
    iconKind: 'crown',
    visualKind: 'crown',
    accentHex: '#e0f2fe',
    localLore: '用月表微米级银丝编织而成的七芒星头冠。',
    collectFeedback: '冠冕加冕银辉，清洁气场辐射整片高地！',
    coinReward: 170,
    bonusEffect: { cleanBurstRadius: 2.1 },
  },
  {
    id: 'relic-coral-branch',
    name: '银海结晶珊瑚枝',
    rarity: '稀有',
    lat: 0.56,
    lon: -3,
    iconKind: 'bonsai',
    visualKind: 'flora',
    accentHex: '#fb7185',
    localLore: '远古月海留下的硅酸盐晶枝，像海底粉红珊瑚。',
    collectFeedback: '晶枝颤动撒落珊瑚粉，刷洗效率大幅跃升！',
    coinReward: 104,
  },
  {
    id: 'relic-time-capsule-77',
    name: '77号航行时间舱',
    rarity: '稀有',
    lat: 0.55,
    lon: -2.08,
    iconKind: 'capsule',
    visualKind: 'capsule',
    accentHex: '#60a5fa',
    localLore: '密封着上世纪小朋友寄给月亮的画作与糖纸。',
    collectFeedback: '拧开钛合金舱盖，里面藏着满满一袋纪念月尘币！',
    coinReward: 120,
  },
  {
    id: 'relic-rose-quartz-prism',
    name: '蔷薇星芒晶柱',
    rarity: '稀有',
    lat: 0.44,
    lon: -0.46,
    iconKind: 'prism',
    visualKind: 'prism',
    accentHex: '#fda4af',
    localLore: '散发微温的粉色六角晶柱，据说是月球的好心情结晶。',
    collectFeedback: '蔷薇暖光涌上刷头，拂去周遭几米厚的黑灰！',
    coinReward: 102,
    bonusEffect: { cleanBurstRadius: 1.5 },
  },
  {
    id: 'relic-celestial-bell',
    name: '广寒鎏金祈愿铃',
    rarity: '传说',
    lat: 0.43,
    lon: 1.94,
    iconKind: 'bell',
    visualKind: 'chalice',
    accentHex: '#fde047',
    localLore: '挂在月桂最高枝的宝铃，传说刷亮它就能美梦成真。',
    collectFeedback: '鎏金光波如钟声荡开，月尘币掉落双倍狂飙！',
    coinReward: 165,
    bonusEffect: { buffType: 'coins', buffDuration: 11 },
  },
  {
    id: 'relic-amber-spore',
    name: '太古琥珀月孢',
    rarity: '罕见',
    lat: 0.38,
    lon: 0.8,
    iconKind: 'orb',
    visualKind: 'orb',
    accentHex: '#fb923c',
    localLore: '透明琥珀里凝固着一粒来自太阳系黎明期的微尘。',
    collectFeedback: '把琥珀擦得晶莹剔透，仿佛摸到了四十亿年前的阳光！',
    coinReward: 85,
  },
  {
    id: 'relic-zero-g-pearl',
    name: '失重银贝夜明珠',
    rarity: '稀有',
    lat: 0.35,
    lon: 2.64,
    iconKind: 'moonstone',
    visualKind: 'orb',
    accentHex: '#99f6e4',
    localLore: '不用充电也会在月背黑暗处幽幽发亮的奶白珍珠。',
    collectFeedback: '夜明珠柔和照亮夜色，刷毛如获新生！',
    coinReward: 112,
    bonusEffect: { integrityDelta: 1 },
  },
  {
    id: 'relic-chronos-compass',
    name: '双针子午星表',
    rarity: '稀有',
    lat: 0.33,
    lon: -2.73,
    iconKind: 'astrolabe',
    visualKind: 'star',
    accentHex: '#38bdf8',
    localLore: '一根指针走地球时间，另一根永远追随潮汐变化。',
    collectFeedback: '星表加速跳动，赋予你如风般的低重力步速！',
    coinReward: 106,
    bonusEffect: { buffType: 'speed', buffDuration: 9 },
  },
  {
    id: 'relic-emerald-tablet',
    name: '翠玉洁净铭板',
    rarity: '传说',
    lat: 0.3,
    lon: 2.99,
    iconKind: 'scroll',
    visualKind: 'scroll',
    accentHex: '#10b981',
    localLore: '刻着“刷过之处，皆为光亮”古老箴言的碧玉板。',
    collectFeedback: '翠玉古铭发光响应，强力净尘波横扫而出！',
    coinReward: 158,
    bonusEffect: { buffType: 'power', buffDuration: 9, cleanBurstRadius: 1.7 },
  },
  {
    id: 'relic-diamond-dust-vial',
    name: '碎钻星尘玻璃瓶',
    rarity: '稀有',
    lat: 0.3,
    lon: -0.9,
    iconKind: 'potion',
    visualKind: 'capsule',
    accentHex: '#e0f2fe',
    localLore: '装满微米级陨石钻石粉末的细颈瓶，晃一晃像银河。',
    collectFeedback: '撒一点星钻粉进牙膏，抛光闪耀度瞬间爆表！',
    coinReward: 115,
  },
  {
    id: 'relic-lunar-lotus',
    name: '霜瓣冰晶莲花',
    rarity: '传说',
    lat: 0.29,
    lon: 1.5,
    iconKind: 'bonsai',
    visualKind: 'flora',
    accentHex: '#67e8f9',
    localLore: '八片半透明水晶花瓣层层舒展的月面奇花。',
    collectFeedback: '冰莲绽放清冽光华，洁白泡沫席卷整座山谷！',
    coinReward: 162,
    bonusEffect: { cleanBurstRadius: 2.0 },
  },
  {
    id: 'relic-sapphire-diadem',
    name: '靛蓝陨石宝石冠',
    rarity: '稀有',
    lat: 0.29,
    lon: -2.38,
    iconKind: 'crown',
    visualKind: 'crown',
    accentHex: '#6366f1',
    localLore: '镶嵌着五颗深海蓝宝的优雅发冠，典雅又神秘。',
    collectFeedback: '蓝宝星芒闪耀，获得短暂强力刷毛加持！',
    coinReward: 118,
    bonusEffect: { buffType: 'power', buffDuration: 7 },
  },
  {
    id: 'relic-jade-rabbit-medal',
    name: '广寒模范清洁勋章',
    rarity: '罕见',
    lat: 0.27,
    lon: -1.46,
    iconKind: 'medal',
    visualKind: 'star',
    accentHex: '#fde68a',
    localLore: '正面铸着举着牙刷的兔子浮雕，背面刻着“真干净”。',
    collectFeedback: '别上荣誉勋章，月球广播站发来表扬贺电！',
    coinReward: 88,
  },
  {
    id: 'relic-quasar-crystal',
    name: '紫微类星体晶簇',
    rarity: '传说',
    lat: 0.16,
    lon: 1.07,
    iconKind: 'crystal',
    visualKind: 'crystal',
    accentHex: '#a855f7',
    localLore: '会随你的脚步节奏微微呼吸明暗的深紫晶体。',
    collectFeedback: '紫微晶簇引爆璀璨能量波，收益翻倍持续涌来！',
    coinReward: 172,
    bonusEffect: { buffType: 'coins', buffDuration: 12 },
  },
  {
    id: 'relic-solar-sail-pin',
    name: '金箔太阳帆胸针',
    rarity: '罕见',
    lat: 0.15,
    lon: -0.41,
    iconKind: 'ribbon',
    visualKind: 'prism',
    accentHex: '#fbbf24',
    localLore: '用退役光帆边角料折成的微型纸船胸针。',
    collectFeedback: '乘着太阳风轻轻一跃，跑图步速明显轻盈！',
    coinReward: 82,
    bonusEffect: { buffType: 'speed', buffDuration: 6 },
  },
  {
    id: 'relic-mercury-goblet',
    name: '液态银月之杯',
    rarity: '稀有',
    lat: 0.14,
    lon: 1.99,
    iconKind: 'chalice',
    visualKind: 'chalice',
    accentHex: '#cbd5e1',
    localLore: '杯面如水银般倒映着整片星空与地球弧线。',
    collectFeedback: '银光杯壁洗出镜面级反光，四周灰尘纷纷退散！',
    coinReward: 108,
  },
  {
    id: 'relic-crimson-meteor',
    name: '绯红火花星陨石',
    rarity: '稀有',
    lat: 0.06,
    lon: 2.69,
    iconKind: 'meteorite',
    visualKind: 'crystal',
    accentHex: '#fb7185',
    localLore: '在大气层边缘擦出火花后落到月面的赤铁宝石。',
    collectFeedback: '炽热余温化作澎湃刷力，顽固污渍一刷即净！',
    coinReward: 110,
    bonusEffect: { buffType: 'power', buffDuration: 8 },
  },
  {
    id: 'relic-dream-mirror',
    name: '月背幻境万花镜',
    rarity: '稀有',
    lat: 0.06,
    lon: -1.2,
    iconKind: 'mirror',
    visualKind: 'capsule',
    accentHex: '#f472b6',
    localLore: '往里看去，全是泡泡组成的多彩几何万花筒。',
    collectFeedback: '转一圈万花筒，漫天彩泡把月亮染得闪闪亮！',
    coinReward: 104,
    bonusEffect: { cleanBurstRadius: 1.5 },
  },
  {
    id: 'relic-starlight-chest',
    name: '秘银星锁藏宝箱',
    rarity: '传说',
    lat: 0.05,
    lon: -2.68,
    iconKind: 'coinpouch',
    visualKind: 'relicBox',
    accentHex: '#22d3ee',
    localLore: '用星光密匙才能打开的秘银宝箱，沉重无比。',
    collectFeedback: '咔哒开箱！海量月尘金币与晶莹星辉喷涌而出！',
    coinReward: 190,
    bonusEffect: { buffType: 'coins', buffDuration: 10 },
  },
  {
    id: 'relic-citrine-pillar',
    name: '晨曦蜜蜡黄晶柱',
    rarity: '稀有',
    lat: 0.03,
    lon: -1.76,
    iconKind: 'crystal',
    visualKind: 'crystal',
    accentHex: '#facc15',
    localLore: '像凝固了正午阳光般的金黄色透明方解石柱。',
    collectFeedback: '金色日光穿透厚尘，周边月表立刻暖洋洋的！',
    coinReward: 105,
  },
  {
    id: 'relic-phantom-jelly-orb',
    name: '霓虹星海海蜇球',
    rarity: '稀有',
    lat: 0.02,
    lon: 3.04,
    iconKind: 'orb',
    visualKind: 'orb',
    accentHex: '#2dd4bf',
    localLore: '球体里悬浮着荧光蓝水母般的丝状星云结晶。',
    collectFeedback: '轻触发光球面，水母触须化作薄荷清洁浪！',
    coinReward: 112,
    bonusEffect: { cleanBurstRadius: 1.6 },
  },
  {
    id: 'relic-lunar-diploma',
    name: '荣誉刷月学位卷轴',
    rarity: '罕见',
    lat: 0.01,
    lon: 1.55,
    iconKind: 'scroll',
    visualKind: 'scroll',
    accentHex: '#93c5fd',
    localLore: '月球大学颁发的“口腔与地表双料卫生博士”证书。',
    collectFeedback: '正式持证上岗！刷牙手势都变得专业了起来！',
    coinReward: 85,
  },
  {
    id: 'relic-amber-bell',
    name: '琥珀蜜糖小茶铃',
    rarity: '罕见',
    lat: -0.12,
    lon: 1.12,
    iconKind: 'bell',
    visualKind: 'chalice',
    accentHex: '#f59e0b',
    localLore: '用来召唤玉兔送下午茶的精致琥珀摇铃。',
    collectFeedback: '摇响茶铃，刷毛恢复了一份珍贵体力！',
    coinReward: 84,
    bonusEffect: { integrityDelta: 1 },
  },
  {
    id: 'relic-cyan-diamond',
    name: '天青八面体巨钻',
    rarity: '传说',
    lat: -0.13,
    lon: 2.04,
    iconKind: 'prism',
    visualKind: 'star',
    accentHex: '#38bdf8',
    localLore: '完美对称的陨石天然八面体晶钻，通体湛蓝无瑕。',
    collectFeedback: '天青巨钻发出高能折射波，整片区域焕然一新！',
    coinReward: 185,
    bonusEffect: { cleanBurstRadius: 2.2, buffType: 'power', buffDuration: 9 },
  },
  {
    id: 'relic-mint-elixir',
    name: '极地万年薄荷露',
    rarity: '稀有',
    lat: -0.15,
    lon: -0.93,
    iconKind: 'potion',
    visualKind: 'capsule',
    accentHex: '#5eead4',
    localLore: '只在最深撞击坑底才凝结一滴的清凉浓缩精粹。',
    collectFeedback: '刷头蘸上万年薄荷露，清凉感直冲天灵盖！',
    coinReward: 114,
    bonusEffect: { integrityDelta: 2 },
  },
  {
    id: 'relic-stardust-ribbon',
    name: '银河织梦彩带',
    rarity: '稀有',
    lat: -0.17,
    lon: 2.39,
    iconKind: 'ribbon',
    visualKind: 'flora',
    accentHex: '#c084fc',
    localLore: '轻轻一甩就会拖曳出闪亮彗星尾迹的星纱丝带。',
    collectFeedback: '丝带随步伐飞舞，低重力移动瞬间提速！',
    coinReward: 102,
    bonusEffect: { buffType: 'speed', buffDuration: 9 },
  },
  {
    id: 'relic-jade-astrolabe',
    name: '月宫玄玉浑天仪',
    rarity: '传说',
    lat: -0.18,
    lon: -1.5,
    iconKind: 'astrolabe',
    visualKind: 'orb',
    accentHex: '#34d399',
    localLore: '缩小成掌心大小的玉雕浑天仪，内有微缩星辰自转。',
    collectFeedback: '浑天仪运转周天，周边月尘全自动剥落飞散！',
    coinReward: 170,
    bonusEffect: { cleanBurstRadius: 1.9, buffType: 'speed', buffDuration: 8 },
  },
  {
    id: 'relic-coral-mirror',
    name: '霓霞云母手镜',
    rarity: '罕见',
    lat: -0.19,
    lon: -2.98,
    iconKind: 'mirror',
    visualKind: 'relicBox',
    accentHex: '#fda4af',
    localLore: '背壳镶满渐变云母片，在阳光下会泛出晚霞色泽。',
    collectFeedback: '云母晚霞掠过尘面，温柔拂净眼前一片土地！',
    coinReward: 86,
  },
  {
    id: 'relic-gold-moonstone',
    name: '金曦猫眼月光石',
    rarity: '稀有',
    lat: -0.19,
    lon: -0.58,
    iconKind: 'moonstone',
    visualKind: 'crystal',
    accentHex: '#fde047',
    localLore: '转动角度时中心会游动一条金色细光线的珍稀宝石。',
    collectFeedback: '猫眼金线闪过，月尘币收益骤增！',
    coinReward: 116,
    bonusEffect: { buffType: 'coins', buffDuration: 9 },
  },
  {
    id: 'relic-bronze-telescope',
    name: '古典星象巡天镜',
    rarity: '稀有',
    lat: -0.21,
    lon: 2.74,
    iconKind: 'telescope',
    visualKind: 'capsule',
    accentHex: '#fbbf24',
    localLore: '刻满星官图腾的古董铜镜筒，视野直达木星卫星。',
    collectFeedback: '透过星象镜锁定目标，下一段路程格外顺畅！',
    coinReward: 105,
  },
  {
    id: 'relic-silver-coinbox',
    name: '星际快递金币匣',
    rarity: '稀有',
    lat: -0.23,
    lon: -2.63,
    iconKind: 'coinpouch',
    visualKind: 'relicBox',
    accentHex: '#60a5fa',
    localLore: '忘了收件人的宇宙顺丰小银盒，里面全是闪亮纪念币。',
    collectFeedback: '叮铃哐啷倒出一大捧纪念月尘币！',
    coinReward: 140,
  },
  {
    id: 'relic-eternal-crown',
    name: '星夜极光之冕',
    rarity: '传说',
    lat: -0.27,
    lon: 1.6,
    iconKind: 'crown',
    visualKind: 'crown',
    accentHex: '#a78bfa',
    localLore: '传说唯有能把整颗月球刷到发光的洁癖大师才配戴上。',
    collectFeedback: '至高星夜冠冕苏醒！全属性鼓舞涌遍全身！',
    coinReward: 200,
    bonusEffect: { integrityDelta: 2, cleanBurstRadius: 2.2, buffType: 'power', buffDuration: 10 },
  },
];

export const ENTITY_CODEX: EntityCodexDef[] = [
  { id: 'bunny', name: '逃逸尘团', tag: '游走弄脏', counterShort: '滑冲/刷洗捕获 +🪙', accentHex: '#a8a29e' },
  { id: 'urchin', name: '静电浮雷', tag: '蓄力电爆', counterShort: '黄圈闪避 / [1]薄荷泡中和', accentHex: '#f59e0b' },
  { id: 'geyser', name: '泥沼喷口', tag: '间歇喷灰', counterShort: '间隙强刷 / [4]星光束封口', accentHex: '#fb7185' },
];

export const RANDOM_EVENTS: RandomEventDef[] = [
  // ==================== 原有 12 个随机事件 ====================
  {
    id: 'evt-telescope',
    title: '地球天文台围观！',
    scene: '望远镜拍到了冒薄荷泡的月球，弹幕瞬间刷屏。',
    sceneKind: 'telescope',
    choices: [
      { id: 'pose', label: '对着地球比心猛刷', badges: ['+60 🪙', '大范围净尘'], effect: { coinsDelta: 60, cleanBurstRadius: 2.9 } },
      { id: 'focus', label: '加速展示专业刷法', badges: ['12s 疾速', '刷毛 +1'], effect: { buffType: 'speed', buffDuration: 12, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-rabbit-inspect',
    title: '玉兔深夜突击巡检',
    scene: '玉兔端着保温杯路过，好奇地闻了闻你的牙膏泡。',
    sceneKind: 'rabbit',
    choices: [
      { id: 'treat', label: '挤一坨薄荷泡分享', badges: ['14s 双倍🪙', '掉落盲盒'], effect: { buffType: 'coins', buffDuration: 14, spawnTreasure: true } },
      { id: 'ask-help', label: '请它顺手赶走浮雷', badges: ['全场镇静', '刷毛 +2'], effect: { calmHazards: true, integrityDelta: 2 } },
    ],
  },
  {
    id: 'evt-solar-wind',
    title: '金色太阳风掠过',
    scene: '静电微风吹过静海，刷毛突然带上了超强吸附力。',
    sceneKind: 'solar',
    choices: [
      { id: 'overdrive', label: '顺势开启刷毛超频', badges: ['12s 强力刷', '+40 🪙'], effect: { buffType: 'power', buffDuration: 12, coinsDelta: 40 } },
      { id: 'shield', label: '起泡护住整根牙刷', badges: ['刷毛 +2', '周边净尘'], effect: { integrityDelta: 2, cleanBurstRadius: 2.5 } },
    ],
  },
  {
    id: 'evt-rover-radio',
    title: '退役月面车发来暗号',
    scene: '老月面车转了转天线，似乎想让你帮它擦擦太阳能板。',
    sceneKind: 'rover',
    choices: [
      { id: 'polish-rover', label: '帮它把车身刷锃亮', badges: ['+80 🪙', '周边净尘'], effect: { coinsDelta: 80, cleanBurstRadius: 2.3 } },
      { id: 'turbo-battery', label: '借一点备用太阳能', badges: ['14s 疾速', '掉落盲盒'], effect: { buffType: 'speed', buffDuration: 14, spawnTreasure: true } },
    ],
  },
  {
    id: 'evt-meteor-mint',
    title: '薄荷冰晶陨石坠落',
    scene: '一颗清凉发亮的迷你冰陨石落进身旁环形山。',
    sceneKind: 'meteor',
    choices: [
      { id: 'absorb', label: '蘸满刷头横扫一片', badges: ['超大净尘波', '+45 🪙'], effect: { cleanBurstRadius: 3.8, coinsDelta: 45 } },
      { id: 'collect', label: '装盒打包卖个好价', badges: ['+90 🪙', '刷毛 +1'], effect: { coinsDelta: 90, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-ufo-pass',
    title: '路过一艘强迫症飞碟',
    scene: '外星游客赞叹你的刷痕笔直，顺手丢下一只补给盒。',
    sceneKind: 'ufo',
    choices: [
      { id: 'accept', label: '挥挥牙刷收下补给', badges: ['掉落盲盒', '+50 🪙'], effect: { coinsDelta: 50, spawnTreasure: true } },
      { id: 'beam', label: '借飞碟光束照亮月尘', badges: ['12s 强力刷', '大范围净尘'], effect: { buffType: 'power', buffDuration: 12, cleanBurstRadius: 2.8 } },
    ],
  },
  {
    id: 'evt-space-cat',
    title: '透明头盔橘猫路过',
    scene: '一只肥嘟嘟的太空橘猫追着你的薄荷泡泡满地打滚。',
    sceneKind: 'cat',
    choices: [
      { id: 'pet', label: '用软毛顺便给它梳毛', badges: ['刷毛回满', '+55 🪙'], effect: { integrityDelta: 5, coinsDelta: 55 } },
      { id: 'play', label: '吹一串泡泡陪它赛跑', badges: ['15s 疾速', '周边净尘'], effect: { buffType: 'speed', buffDuration: 15, cleanBurstRadius: 2.4 } },
    ],
  },
  {
    id: 'evt-balloon',
    title: '飘来地球的氦气气球',
    scene: '气球系着一张许愿卡：希望今晚的月亮亮晶晶。',
    sceneKind: 'balloon',
    choices: [
      { id: 'wish', label: '认真兑现这份愿望', badges: ['超大净尘波', '刷毛 +1'], effect: { cleanBurstRadius: 3.4, integrityDelta: 1 } },
      { id: 'coins', label: '挂在灯塔上招财祈福', badges: ['15s 双倍🪙', '+40 🪙'], effect: { buffType: 'coins', buffDuration: 15, coinsDelta: 40 } },
    ],
  },
  {
    id: 'evt-rainbow',
    title: '月尘折射出星际彩虹',
    scene: '飘散的薄荷微粒在阳光下化作一道清澈的弧光。',
    sceneKind: 'rainbow',
    choices: [
      { id: 'surf', label: '顺着弧光冲刺刷洗', badges: ['13s 疾速', '周边净尘'], effect: { buffType: 'speed', buffDuration: 13, cleanBurstRadius: 2.6 } },
      { id: 'harvest', label: '收集彩虹星屑变现', badges: ['+95 🪙'], effect: { coinsDelta: 95 } },
    ],
  },
  {
    id: 'evt-capsule',
    title: '撞见尘封时光胶囊',
    scene: '刷毛刮开一层厚灰，露出闪烁微光的金属圆筒。',
    sceneKind: 'capsule',
    choices: [
      { id: 'open', label: '当场拧开看看惊喜', badges: ['+75 🪙', '掉落盲盒'], effect: { coinsDelta: 75, spawnTreasure: true } },
      { id: 'polish', label: '先帮胶囊彻底抛个光', badges: ['12s 强力刷', '刷毛 +1'], effect: { buffType: 'power', buffDuration: 12, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-comet',
    title: '迷你冰彗星擦肩而过',
    scene: '彗尾撒下细碎冰雾，把顽固的月尘都泡软了。',
    sceneKind: 'comet',
    choices: [
      { id: 'sweep', label: '趁尘土泡软疯狂横扫', badges: ['超大净尘波', '10s 强力刷'], effect: { cleanBurstRadius: 3.6, buffType: 'power', buffDuration: 10 } },
      { id: 'calm', label: '用冷雾冻结附近危险', badges: ['全场镇静', '+65 🪙'], effect: { calmHazards: true, coinsDelta: 65 } },
    ],
  },
  {
    id: 'evt-eclipse',
    title: '短暂半影月食降临',
    scene: '地球影子轻轻掠过，黑暗中发光的宝物格外显眼。',
    sceneKind: 'eclipse',
    choices: [
      { id: 'hunt', label: '趁机循光寻宝！', badges: ['掉落盲盒', '14s 双倍🪙'], effect: { spawnTreasure: true, buffType: 'coins', buffDuration: 14 } },
      { id: 'rest', label: '趁凉快整理一下刷毛', badges: ['刷毛回满', '周边净尘'], effect: { integrityDelta: 5, cleanBurstRadius: 2.4 } },
    ],
  },

  // ==================== 新增 22 个随机事件 ====================
  {
    id: 'evt-lunar-aurora',
    title: '罕见月面磁极光！',
    scene: '局部磁场意外勾勒出翡翠色极光，把灰扑扑的坑壁映得像宝石。',
    sceneKind: 'aurora',
    choices: [
      { id: 'dance', label: '踩着极光光束来回猛刷', badges: ['14s 强力刷', '大范围净尘'], effect: { buffType: 'power', buffDuration: 14, cleanBurstRadius: 3.1 } },
      { id: 'bottle-glow', label: '用牙膏收集一缕极光粉', badges: ['+110 🪙', '刷毛 +1'], effect: { coinsDelta: 110, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-treasure-rain',
    title: '轨道补给舱意外开仓！',
    scene: '一串金闪闪的迷你盲盒挂着降落伞，朝你的方向飘来。',
    sceneKind: 'treasure',
    choices: [
      { id: 'catch-box', label: '稳稳接住盲盒先开为敬', badges: ['掉落盲盒', '+60 🪙'], effect: { spawnTreasure: true, coinsDelta: 60 } },
      { id: 'loot-coins', label: '先捞散落的纪念金币', badges: ['15s 双倍🪙', '+85 🪙'], effect: { buffType: 'coins', buffDuration: 15, coinsDelta: 85 } },
    ],
  },
  {
    id: 'evt-astronaut-selfie',
    title: '迷路宇航员请求合影',
    scene: '隔壁基地的宇航员举着相机，想和亮晶晶的洁癖牙刷合影。',
    sceneKind: 'astronaut',
    choices: [
      { id: 'smile-scrub', label: '现场表演花式旋转抛光', badges: ['+75 🪙', '大范围净尘'], effect: { coinsDelta: 75, cleanBurstRadius: 2.8 } },
      { id: 'swap-spare', label: '顺手问他借点备用刷毛胶', badges: ['刷毛 +3', '10s 疾速'], effect: { integrityDelta: 3, buffType: 'speed', buffDuration: 10 } },
    ],
  },
  {
    id: 'evt-dj-satellite',
    title: '复古舞曲卫星广播中',
    scene: '低轨道广播卫星切到了《太空搓澡歌》，鼓点震得月尘直跳。',
    sceneKind: 'music',
    choices: [
      { id: 'boogie', label: '跟着 BPM 疯狂左右横刷', badges: ['16s 疾速', '周边净尘'], effect: { buffType: 'speed', buffDuration: 16, cleanBurstRadius: 2.5 } },
      { id: 'remix', label: '让节拍震晕静电浮雷', badges: ['全场镇静', '+70 🪙'], effect: { calmHazards: true, coinsDelta: 70 } },
    ],
  },
  {
    id: 'evt-crystal-geyser',
    title: '地底薄荷温泉喷涌！',
    scene: '一处沉睡小坑突然冒出清凉泡沫泉，瞬间把附近空气吹香。',
    sceneKind: 'crystal',
    choices: [
      { id: 'soak-brush', label: '把整根牙刷放进去泡澡', badges: ['刷毛回满', '12s 强力刷'], effect: { integrityDelta: 5, buffType: 'power', buffDuration: 12 } },
      { id: 'splash-wave', label: '借着水压引爆巨型泡泡浪', badges: ['超大净尘波', '+50 🪙'], effect: { cleanBurstRadius: 4.0, coinsDelta: 50 } },
    ],
  },
  {
    id: 'evt-midautumn-lanterns',
    title: '月宫飘出千盏小花灯',
    scene: '无数纸折荷花灯顺着引力微风飘过静海，点亮了整片夜空。',
    sceneKind: 'lanterns',
    choices: [
      { id: 'light-way', label: '顺着灯影摸去寻宝', badges: ['掉落盲盒', '12s 疾速'], effect: { spawnTreasure: true, buffType: 'speed', buffDuration: 12 } },
      { id: 'make-wish', label: '借灯火许愿财源广进', badges: ['16s 双倍🪙', '+65 🪙'], effect: { buffType: 'coins', buffDuration: 16, coinsDelta: 65 } },
    ],
  },
  {
    id: 'evt-tiny-crater-spa',
    title: '发现天然环形山澡堂',
    scene: '这个碗状小坑圆润极了，简直天生适合挤满牙膏泡刷个痛快。',
    sceneKind: 'crater',
    choices: [
      { id: 'deep-clean', label: '绕着坑壁刷成镜面碗', badges: ['超大净尘波', '+75 🪙'], effect: { cleanBurstRadius: 3.5, coinsDelta: 75 } },
      { id: 'foam-bath', label: '舒舒服服修整一下刷毛', badges: ['刷毛 +2', '全场镇静'], effect: { integrityDelta: 2, calmHazards: true } },
    ],
  },
  {
    id: 'evt-geo-satellite',
    title: '地球同步气象星扫过',
    scene: '卫星贴心地发来一份《今日最脏环形山热点图》。',
    sceneKind: 'satellite',
    choices: [
      { id: 'lock-target', label: '照着雷达重点暴风清扫', badges: ['14s 强力刷', '+55 🪙'], effect: { buffType: 'power', buffDuration: 14, coinsDelta: 55 } },
      { id: 'scan-loot', label: '顺便用雷达扫出隐藏宝物', badges: ['掉落盲盒', '12s 双倍🪙'], effect: { spawnTreasure: true, buffType: 'coins', buffDuration: 12 } },
    ],
  },
  {
    id: 'evt-osmanthus-shower',
    title: '广寒桂花瓣飘雪啦',
    scene: '阵阵金色甜香穿过真空直达心底，连逃逸尘团都停下来发呆。',
    sceneKind: 'aurora',
    choices: [
      { id: 'collect-petals', label: '揉进牙膏泡里增香抛光', badges: ['15s 双倍🪙', '周边净尘'], effect: { buffType: 'coins', buffDuration: 15, cleanBurstRadius: 2.4 } },
      { id: 'calm-all', label: '趁大家都在赏花偷偷清场', badges: ['全场镇静', '刷毛 +2'], effect: { calmHazards: true, integrityDelta: 2 } },
    ],
  },
  {
    id: 'evt-lunar-delivery',
    title: '月面外卖小哥走错坑',
    scene: '一只背着保温箱的机械兔拎错订单，非要塞给你一份清洁礼包。',
    sceneKind: 'rabbit',
    choices: [
      { id: 'take-pack', label: '礼貌签收神秘能量礼盒', badges: ['掉落盲盒', '刷毛 +2'], effect: { spawnTreasure: true, integrityDelta: 2 } },
      { id: 'tip-rabbit', label: '回赠一个薄荷泡给好评', badges: ['+105 🪙'], effect: { coinsDelta: 105 } },
    ],
  },
  {
    id: 'evt-static-storm',
    title: '高空静电火花秀',
    scene: '细微电弧在月尘上方噼啪跳跃，正适合给声波牙刷免费充电！',
    sceneKind: 'solar',
    choices: [
      { id: 'supercharge', label: '举起刷柄吸收满格电弧', badges: ['15s 强力刷', '12s 疾速'], effect: { buffType: 'power', buffDuration: 15 } },
      { id: 'discharge', label: '把电弧引向地面清灰', badges: ['超大净尘波', '全场镇静'], effect: { cleanBurstRadius: 3.4, calmHazards: true } },
    ],
  },
  {
    id: 'evt-moonquake-rattle',
    title: '轻微月震震出古物',
    scene: '脚下轻轻抖了三秒，深埋在灰层里的宝贝竟然自己顶出了头！',
    sceneKind: 'treasure',
    choices: [
      { id: 'excavate', label: '火速冲过去撬开宝盒', badges: ['掉落盲盒', '+80 🪙'], effect: { spawnTreasure: true, coinsDelta: 80 } },
      { id: 'shake-dust', label: '趁松动把浮灰全抖干净', badges: ['超大净尘波', '刷毛 +1'], effect: { cleanBurstRadius: 3.7, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-space-painter',
    title: '星际涂鸦大师赞美你',
    scene: '一位路过的宇宙画家说：你刷出来的纯净银白色是最棒的画布！',
    sceneKind: 'rainbow',
    choices: [
      { id: 'canvas-fee', label: '收下他的画布赞助费', badges: ['+120 🪙'], effect: { coinsDelta: 120 } },
      { id: 'brush-upgrade', label: '请他帮忙勾勒顺滑刷线', badges: ['14s 疾速', '周边净尘'], effect: { buffType: 'speed', buffDuration: 14, cleanBurstRadius: 2.7 } },
    ],
  },
  {
    id: 'evt-lost-rover-dog',
    title: '电子巡逻犬叼来零件',
    scene: '一只四足探测犬欢快地摇着天线，把捡到的闪亮宝贝放在你面前。',
    sceneKind: 'rover',
    choices: [
      { id: 'reward-dog', label: '摸摸狗头收下隐藏宝盒', badges: ['掉落盲盒', '刷毛 +1'], effect: { spawnTreasure: true, integrityDelta: 1 } },
      { id: 'race-dog', label: '陪它在月表全速奔跑', badges: ['15s 疾速', '+55 🪙'], effect: { buffType: 'speed', buffDuration: 15, coinsDelta: 55 } },
    ],
  },
  {
    id: 'evt-earthshine-peak',
    title: '地球反照高光时刻！',
    scene: '太平洋反射的蓝白日光刚好照亮这片月海，视野清晰得不可思议。',
    sceneKind: 'telescope',
    choices: [
      { id: 'flash-scrub', label: '趁光线绝佳来一轮大扫除', badges: ['超大净尘波', '+70 🪙'], effect: { cleanBurstRadius: 3.6, coinsDelta: 70 } },
      { id: 'gold-rush', label: '寻找阳光下反光的宝物', badges: ['14s 双倍🪙', '掉落盲盒'], effect: { buffType: 'coins', buffDuration: 14, spawnTreasure: true } },
    ],
  },
  {
    id: 'evt-mint-nebula-draft',
    title: '清凉星云风过境',
    scene: '一阵带着薄荷与青柠气息的宇宙微尘吹散了沉闷的乌云。',
    sceneKind: 'comet',
    choices: [
      { id: 'deep-breath', label: '让刷毛痛快吸满清凉风', badges: ['刷毛回满', '+60 🪙'], effect: { integrityDelta: 5, coinsDelta: 60 } },
      { id: 'turbo-foam', label: '借风势铺开绵密清洁泡', badges: ['大范围净尘', '11s 强力刷'], effect: { cleanBurstRadius: 3.2, buffType: 'power', buffDuration: 11 } },
    ],
  },
  {
    id: 'evt-ufo-carwash',
    title: '外星飞碟也来排队洗车',
    scene: '三架迷你飞碟排成一排悬停在头顶，亮出“求顺便刷亮”灯牌！',
    sceneKind: 'ufo',
    choices: [
      { id: 'wash-ufo', label: '收费给飞碟打蜡抛光', badges: ['+130 🪙'], effect: { coinsDelta: 130 } },
      { id: 'trade-tech', label: '收下他们的超音速清洁券', badges: ['14s 强力刷', '掉落盲盒'], effect: { buffType: 'power', buffDuration: 14, spawnTreasure: true } },
    ],
  },
  {
    id: 'evt-cat-nap-circle',
    title: '太空橘猫的泡泡小窝',
    scene: '刚刚的橘猫居然用你的泡沫垒了个软绵绵的小床开始打盹。',
    sceneKind: 'cat',
    choices: [
      { id: 'tiptoe-clean', label: '绕着猫窝静悄悄全速净尘', badges: ['全场镇静', '大范围净尘'], effect: { calmHazards: true, cleanBurstRadius: 3.0 } },
      { id: 'cat-luck', label: '摸一下肉垫沾沾招财猫气', badges: ['16s 双倍🪙', '刷毛 +1'], effect: { buffType: 'coins', buffDuration: 16, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-crystal-echo',
    title: '月岩水晶共鸣时刻',
    scene: '整片高地的地下晶脉同时发出嗡鸣，声波震松了百年老尘。',
    sceneKind: 'crystal',
    choices: [
      { id: 'resonance', label: '顺着音波全力开刷！', badges: ['超大净尘波', '12s 强力刷'], effect: { cleanBurstRadius: 3.9, buffType: 'power', buffDuration: 12 } },
      { id: 'gather-gems', label: '捡起震落在地表的碎晶', badges: ['+115 🪙'], effect: { coinsDelta: 115 } },
    ],
  },
  {
    id: 'evt-kite-from-earth',
    title: '谁把风筝放到了月球？！',
    scene: '一只燕子风筝慢悠悠落在脚边，线上居然还系着一小袋硬币。',
    sceneKind: 'balloon',
    choices: [
      { id: 'untie-pouch', label: '解开金币袋顺便挥刷致谢', badges: ['+95 🪙', '周边净尘'], effect: { coinsDelta: 95, cleanBurstRadius: 2.3 } },
      { id: 'fly-kite', label: '牵着风筝线顺风漂移冲刺', badges: ['16s 疾速', '刷毛 +1'], effect: { buffType: 'speed', buffDuration: 16, integrityDelta: 1 } },
    ],
  },
  {
    id: 'evt-observatory-laser',
    title: '地面测距激光扫过肩头',
    scene: '紫色的测月激光正好照在你的牙刷头上，闪烁出高能光斑。',
    sceneKind: 'satellite',
    choices: [
      { id: 'reflect-clean', label: '用刷背折射激光清理灰斑', badges: ['超大净尘波', '全场镇静'], effect: { cleanBurstRadius: 3.5, calmHazards: true } },
      { id: 'mark-treasure', label: '顺着激光落点挖出宝盒', badges: ['掉落盲盒', '+70 🪙'], effect: { spawnTreasure: true, coinsDelta: 70 } },
    ],
  },
  {
    id: 'evt-crescent-concert',
    title: '静海月光音乐会开场',
    scene: '月面灯塔播放起空灵八音盒协奏曲，连静电浮雷都放慢了脚步。',
    sceneKind: 'music',
    choices: [
      { id: 'waltz', label: '跳着华尔兹优雅刷完整片', badges: ['15s 双倍🪙', '大范围净尘'], effect: { buffType: 'coins', buffDuration: 15, cleanBurstRadius: 2.8 } },
      { id: 'encore', label: '趁安可阶段修整并镇静全场', badges: ['全场镇静', '刷毛回满'], effect: { calmHazards: true, integrityDelta: 5 } },
    ],
  },
];
