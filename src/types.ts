export type BreedId =
  | 'bengal'
  | 'bsh'
  | 'persian'
  | 'mainecoon'
  | 'russian'
  | 'siamese'
  | 'ash'

export interface CatBreedInfo {
  id: BreedId
  name: string
  defaultPetName: string
  tag: string
  description: string
  accentBg: string
  accentBorder: string
}

export type CatPose =
  | 'sit'
  | 'walk'
  | 'run'
  | 'belly'
  | 'swat'
  | 'play_ball'
  | 'alert'
  | 'wag'
  | 'sleep'
  | 'stretch'
  | 'groom'
  | 'happy'

export type BodyTierId = 'slim' | 'fit' | 'chubby' | 'chonky'

export type GrowthStageId = 'kitten' | 'junior' | 'adult'

export type PersonalityId = 'curious' | 'athletic' | 'foodie' | 'sweet' | 'tsundere'

export type GameSpeed = 0 | 1 | 2 | 4

export interface FoodItem {
  id: string
  name: string
  emoji: string
  description: string
  hunger: number
  mood: number
  calories: number
  cost: number
  badge: string
  badgeColor: string
}

export interface BodyTierInfo {
  id: BodyTierId
  label: string
  emoji: string
  minWeight: number
  maxWeight: number
  scaleX: number
  scaleY: number
  moveSpeed: number
  description: string
  colorClass: string
}

export interface FloatingFeedback {
  id: number
  x: number
  y: number
  text: string
  color?: string
}

export interface PoopItem {
  id: number
  x: number
  y: number
}

export interface BallState {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  bounces: number
}

export interface CatState {
  breed: BreedId
  name: string
  ageDays: number
  hunger: number
  mood: number
  energy: number
  hygiene: number
  weight: number
  coins: number
  lightsOn: boolean
  poops: PoopItem[]
  totalMeals: number
  totalSnacks: number
  totalPlays: number
  totalPets: number
  unlockedTiers: BodyTierId[]
  unlockedBreedTiers: Partial<Record<BreedId, BodyTierId[]>>
  weightHistory: { day: number; weight: number }[]
  lastSavedAt: number
}
