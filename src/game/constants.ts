import {
  BodyTierId,
  BodyTierInfo,
  BreedId,
  CatBreedInfo,
  CatState,
  FoodItem,
  GrowthStageId,
  PersonalityId,
} from '../types'

export const STORAGE_KEY = 'meowlife_save_v1'
export const SECONDS_PER_DAY_AT_1X = 180

export const CAT_BREEDS: CatBreedInfo[] = [
  {
    id: 'bengal',
    name: '豹貓',
    defaultPetName: '阿豹',
    tag: '活力獵手',
    description: '金棕色豹紋花色，精力充沛又愛追球，吃胖後像隻迷你小圓豹！',
    accentBg: 'bg-amber-100/80',
    accentBorder: 'border-amber-300',
  },
  {
    id: 'bsh',
    name: '英國短毛貓',
    defaultPetName: '藍寶',
    tag: '圓臉紳士',
    description: '軟萌厚實的霧藍短毛與圓嘟嘟腮幫子，天生就是發福潛力股！',
    accentBg: 'bg-slate-200/80',
    accentBorder: 'border-slate-400',
  },
  {
    id: 'persian',
    name: '奶油波斯貓',
    defaultPetName: '雪球',
    tag: '蓬鬆雲朵',
    description: '像棉花糖一樣蓬鬆柔軟的奶油長毛，變胖時根本是一顆會走路的雲朵！',
    accentBg: 'bg-orange-50',
    accentBorder: 'border-orange-200',
  },
  {
    id: 'mainecoon',
    name: '緬因貓',
    defaultPetName: '大獅',
    tag: '溫柔巨人',
    description: '擁有霸氣耳毛尖與蓬鬆大圍脖，個性其實超級黏人愛撒嬌。',
    accentBg: 'bg-stone-200/80',
    accentBorder: 'border-stone-400',
  },
  {
    id: 'russian',
    name: '俄羅斯藍貓',
    defaultPetName: '小翡',
    tag: '翡翠精靈',
    description: '絲緞般銀藍毛色配上閃亮翡翠綠眼，平常高冷但對肉泥毫無抵抗力。',
    accentBg: 'bg-teal-50',
    accentBorder: 'border-teal-300',
  },
  {
    id: 'siamese',
    name: '暹羅貓',
    defaultPetName: '拿鐵',
    tag: '焦糖甜心',
    description: '挖煤小黑臉配上清澈藍眼睛，最愛跟著主人討摸摸跟講話。',
    accentBg: 'bg-yellow-100/80',
    accentBorder: 'border-amber-400',
  },
  {
    id: 'ash',
    name: '美國短毛貓',
    defaultPetName: '銀捲',
    tag: '螺旋虎斑',
    description: '經典銀白大理石螺旋花紋，活潑親人、食慾超好很容易圓起來！',
    accentBg: 'bg-zinc-200/80',
    accentBorder: 'border-zinc-400',
  },
]

export function getBreedInfo(breedId: BreedId): CatBreedInfo {
  return CAT_BREEDS.find((b) => b.id === breedId) || CAT_BREEDS[0]
}

export const FOOD_ITEMS: FoodItem[] = [
  {
    id: 'diet',
    name: '低脂減肥糧',
    emoji: '🥗',
    description: '高纖低熱量，幫圓滾滾貓咪控制體重',
    hunger: 22,
    mood: 3,
    calories: 5,
    cost: 5,
    badge: '低熱量・輕盈',
    badgeColor: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'kibble',
    name: '日常乾飼料',
    emoji: '🥣',
    description: '營養均衡的免費主食，維持標準身材',
    hunger: 30,
    mood: 8,
    calories: 16,
    cost: 0,
    badge: '免費・均衡',
    badgeColor: 'bg-amber-100 text-amber-800',
  },
  {
    id: 'can',
    name: '豪華鮪魚罐頭',
    emoji: '🐟',
    description: '香氣撲鼻的主食罐，吃多容易變圓喔',
    hunger: 48,
    mood: 22,
    calories: 36,
    cost: 12,
    badge: '高營養・微增胖',
    badgeColor: 'bg-orange-100 text-orange-700',
  },
  {
    id: 'treat',
    name: '極品肉泥條',
    emoji: '🍣',
    description: '貓咪無法抗拒的罪惡零食，極速催肥神器！',
    hunger: 18,
    mood: 36,
    calories: 55,
    cost: 18,
    badge: '超高熱量・秒變胖',
    badgeColor: 'bg-rose-100 text-rose-700',
  },
]

export function getGrowthStage(ageDays: number): {
  id: GrowthStageId
  label: string
  baseSize: number
  idealWeightOffset: number
} {
  if (ageDays < 3) {
    return { id: 'kitten', label: '幼貓期', baseSize: 0.78, idealWeightOffset: -1.4 }
  }
  if (ageDays < 7) {
    return { id: 'junior', label: '少年貓', baseSize: 0.9, idealWeightOffset: -0.6 }
  }
  return { id: 'adult', label: '成貓期', baseSize: 1.0, idealWeightOffset: 0 }
}

export const BODY_TIERS: BodyTierInfo[] = [
  {
    id: 'slim',
    label: '纖細苗條',
    emoji: '🪶',
    minWeight: 0,
    maxWeight: 3.19,
    scaleX: 0.85,
    scaleY: 1.05,
    moveSpeed: 1.25,
    description: '身手矯健的飛毛腿，跑跳速度最快！',
    colorClass: 'bg-sky-100 text-sky-700 border-sky-200',
  },
  {
    id: 'fit',
    label: '標準勻稱',
    emoji: '✨',
    minWeight: 3.2,
    maxWeight: 5.0,
    scaleX: 1.0,
    scaleY: 1.0,
    moveSpeed: 1.0,
    description: '黃金健康比例，活力滿滿的模範貓咪。',
    colorClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  {
    id: 'chubby',
    label: '微胖肉肉',
    emoji: '🍡',
    minWeight: 5.01,
    maxWeight: 7.0,
    scaleX: 1.22,
    scaleY: 0.94,
    moveSpeed: 0.8,
    description: '臉頰鼓鼓、肚子圓圓，摸起來超有彈性！',
    colorClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    id: 'chonky',
    label: '圓滾滾胖貓',
    emoji: '🎈',
    minWeight: 7.01,
    maxWeight: 99,
    scaleX: 1.44,
    scaleY: 0.88,
    moveSpeed: 0.56,
    description: '傳說中的行走瓦斯桶！跑兩步就會喘，但翻肚超療癒。',
    colorClass: 'bg-rose-100 text-rose-700 border-rose-200',
  },
]

export function getEffectiveAdultWeight(weight: number, ageDays: number): number {
  const stage = getGrowthStage(ageDays)
  return Math.max(1.5, weight - stage.idealWeightOffset)
}

export function getBodyTier(weight: number, ageDays: number): BodyTierInfo {
  const eff = getEffectiveAdultWeight(weight, ageDays)
  if (eff < 3.2) return BODY_TIERS[0]
  if (eff <= 5.0) return BODY_TIERS[1]
  if (eff <= 7.0) return BODY_TIERS[2]
  return BODY_TIERS[3]
}

export function getSmoothBodyScale(weight: number, ageDays: number): { scaleX: number; scaleY: number } {
  const eff = getEffectiveAdultWeight(weight, ageDays)
  const clamped = Math.max(2.2, Math.min(9.5, eff))
  const t = (clamped - 4.0) / 4.5
  const scaleX = Math.max(0.84, Math.min(1.48, 1 + t * 0.38))
  const scaleY = Math.max(0.88, Math.min(1.06, 1 - t * 0.08))
  return { scaleX, scaleY }
}

export function mergeUnlockedBreedTier(
  map: Partial<Record<BreedId, BodyTierId[]>>,
  breed: BreedId,
  tierId: BodyTierId
): Partial<Record<BreedId, BodyTierId[]>> {
  const existing = map[breed] || []
  if (existing.includes(tierId)) return map
  return {
    ...map,
    [breed]: [...existing, tierId],
  }
}

export function countTotalUnlockedForms(map: Partial<Record<BreedId, BodyTierId[]>>): number {
  return Object.values(map).reduce((sum, list) => sum + (list ? list.length : 0), 0)
}

export function getPersonality(state: CatState): { id: PersonalityId; label: string; emoji: string; desc: string } {
  const tier = getBodyTier(state.weight, state.ageDays)
  if (state.ageDays < 3) {
    return { id: 'curious', label: '好奇小奶貓', emoji: '🐾', desc: '剛來到新家，對一切都充滿好奇心！' }
  }
  if (tier.id === 'chonky' || state.totalSnacks >= 5) {
    return { id: 'foodie', label: '幸福大吃貨', emoji: '🍤', desc: '人生最大樂趣就是吃肉泥跟翻肚睡午覺。' }
  }
  if (state.totalPlays >= 10 && (tier.id === 'fit' || tier.id === 'slim')) {
    return { id: 'athletic', label: '陽光運動貓', emoji: '⚡', desc: '最喜歡追雷射點跟拍毛線球，體力超好！' }
  }
  if (state.totalPets >= 12) {
    return { id: 'sweet', label: '黏人撒嬌貓', emoji: '💕', desc: '只要摸摸頭就會開心呼嚕冒愛心。' }
  }
  return { id: 'tsundere', label: '傲嬌小主子', emoji: '😼', desc: '表面高冷，其實偷偷在等你陪牠玩。' }
}

export function createInitialState(breed: BreedId = 'bengal', customName?: string): CatState {
  const info = getBreedInfo(breed)
  return {
    breed,
    name: customName || info.defaultPetName,
    ageDays: 0,
    hunger: 75,
    mood: 82,
    energy: 88,
    hygiene: 95,
    weight: 2.6,
    coins: 45,
    lightsOn: true,
    poops: [],
    totalMeals: 0,
    totalSnacks: 0,
    totalPlays: 0,
    totalPets: 0,
    unlockedTiers: ['fit'],
    unlockedBreedTiers: { [breed]: ['fit'] },
    weightHistory: [{ day: 0, weight: 2.6 }],
    lastSavedAt: Date.now(),
  }
}

export const TIER_ORDER: BodyTierId[] = ['slim', 'fit', 'chubby', 'chonky']
