import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Utensils,
  Sparkles,
  Moon,
  Sun,
  BookOpen,
  Crosshair,
  CircleDot,
} from 'lucide-react'
import {
  BallState,
  BreedId,
  CatPose,
  CatState,
  FloatingFeedback,
  FoodItem,
  GameSpeed,
} from './types'
import {
  CAT_BREEDS,
  createInitialState,
  getBodyTier,
  getBreedInfo,
  mergeUnlockedBreedTier,
  SECONDS_PER_DAY_AT_1X,
  STORAGE_KEY,
} from './game/constants'
import { sound } from './game/sound'
import { TopHud } from './components/TopHud'
import { DustPuff, FlyingFood, RoomScene } from './components/RoomScene'
import { FeedModal } from './components/FeedModal'
import { ProfileModal } from './components/ProfileModal'

type PhysicsBall = BallState & { z: number; vz: number; angle: number }

function loadSavedState(): CatState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<CatState>
    if (typeof parsed.weight === 'number' && typeof parsed.hunger === 'number') {
      const breed: BreedId = parsed.breed || 'bengal'
      const tier = getBodyTier(parsed.weight, parsed.ageDays ?? 0)
      const baseMap = parsed.unlockedBreedTiers || {
        [breed]: parsed.unlockedTiers || [tier.id],
      }
      return {
        ...createInitialState(breed),
        ...parsed,
        breed,
        unlockedBreedTiers: mergeUnlockedBreedTier(baseMap, breed, tier.id),
      }
    }
  } catch {
    // ignore corrupted save
  }
  return createInitialState()
}

export default function App() {
  const [state, setState] = useState<CatState>(loadSavedState)
  const [speed, setSpeed] = useState<GameSpeed>(2)
  const [muted, setMuted] = useState(false)

  // Modals & modes
  const [showFeed, setShowFeed] = useState(false)
  const [profileTab, setProfileTab] = useState<'profile' | 'breeds' | 'showcase' | null>(null)
  const [laserMode, setLaserMode] = useState(false)
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null)

  // Visual / animation state
  const [catX, setCatX] = useState(50)
  const [catY, setCatY] = useState(74)
  const [facingLeft, setFacingLeft] = useState(false)
  const [pose, setPose] = useState<CatPose>('sit')
  const [isEating, setIsEating] = useState(false)
  const [isMoving, setIsMoving] = useState(false)
  const [bounceKey, setBounceKey] = useState(0)
  const [ball, setBall] = useState<PhysicsBall>({
    active: false,
    x: 50,
    y: 74,
    vx: 0,
    vy: 0,
    bounces: 0,
    z: 0,
    vz: 0,
    angle: 0,
  })
  const [dustPuffs, setDustPuffs] = useState<DustPuff[]>([])
  const [flyingFood, setFlyingFood] = useState<FlyingFood | null>(null)
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([])

  // Refs for butter-smooth 60 FPS requestAnimationFrame physics loop
  const catPosRef = useRef({ x: 50, y: 74 })
  const targetPosRef = useRef<{ x: number; y: number } | null>(null)
  const ballRef = useRef<PhysicsBall>(ball)
  const laserRef = useRef<{ active: boolean; pos: { x: number; y: number } | null }>({
    active: false,
    pos: null,
  })
  const poseLockUntilRef = useRef<number>(0)
  const lastDustTimeRef = useRef<number>(0)
  const feedbackIdRef = useRef<number>(1)
  const laserBurnAccumRef = useRef<number>(0)
  const stateRef = useRef(state)

  stateRef.current = state
  laserRef.current = { active: laserMode, pos: laserPos }

  const addFeedback = useCallback((x: number, y: number, text: string, color = 'text-amber-900') => {
    const id = feedbackIdRef.current++
    setFeedbacks((prev) => [...prev.slice(-10), { id, x, y, text, color }])
    setTimeout(() => {
      setFeedbacks((prev) => prev.filter((f) => f.id !== id))
    }, 1150)
  }, [])

  const spawnDust = useCallback((x: number, y: number) => {
    const id = feedbackIdRef.current++
    setDustPuffs((prev) => [...prev.slice(-6), { id, x, y }])
    setTimeout(() => {
      setDustPuffs((prev) => prev.filter((d) => d.id !== id))
    }, 520)
  }, [])

  // Auto-save to LocalStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastSavedAt: Date.now() }))
      } catch {
        // ignore quota errors
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [state])

  // Core accelerated simulation tick (every 1 second)
  useEffect(() => {
    if (speed === 0) return

    const interval = setInterval(() => {
      setState((prev) => {
        const dtDays = speed / SECONDS_PER_DAY_AT_1X
        const newAge = prev.ageDays + dtDays

        const rate = 0.22 * speed
        const isSleeping = !prev.lightsOn

        const newHunger = Math.max(0, prev.hunger - (isSleeping ? rate * 0.45 : rate * 1.15))
        const newEnergy = isSleeping
          ? Math.min(100, prev.energy + rate * 3.4)
          : Math.max(0, prev.energy - rate * 0.65)

        const poopPenalty = prev.poops.length * 0.55 * speed
        const newHygiene = Math.max(0, prev.hygiene - rate * 0.35 - poopPenalty)

        const moodDelta =
          (newHunger < 20 ? -rate * 1.2 : 0) +
          (newHygiene < 30 ? -rate * 0.9 : 0) +
          (isSleeping ? rate * 0.3 : -rate * 0.35)
        const newMood = Math.max(0, Math.min(100, prev.mood + moodDelta))

        let newWeight = prev.weight
        if (Math.floor(newAge) > Math.floor(prev.ageDays) && newAge <= 8) {
          newWeight += 0.25
        }
        if (newHunger < 15) {
          newWeight = Math.max(1.8, newWeight - 0.015 * speed)
        }

        let newPoops = prev.poops
        if (prev.lightsOn && prev.poops.length < 3 && Math.random() < 0.012 * speed) {
          newPoops = [
            ...prev.poops,
            {
              id: Date.now() + Math.random(),
              x: 18 + Math.random() * 64,
              y: 72 + Math.random() * 14,
            },
          ]
        }

        const tier = getBodyTier(newWeight, newAge)
        const unlockedTiers = prev.unlockedTiers.includes(tier.id)
          ? prev.unlockedTiers
          : [...prev.unlockedTiers, tier.id]

        const lastHist = prev.weightHistory[prev.weightHistory.length - 1]
        let weightHistory = prev.weightHistory
        if (!lastHist || newAge - lastHist.day >= 0.5 || Math.abs(newWeight - lastHist.weight) >= 0.35) {
          weightHistory = [
            ...prev.weightHistory.slice(-29),
            { day: Number(newAge.toFixed(2)), weight: Number(newWeight.toFixed(2)) },
          ]
        }

        return {
          ...prev,
          ageDays: newAge,
          hunger: newHunger,
          mood: newMood,
          energy: newEnergy,
          hygiene: newHygiene,
          weight: Number(newWeight.toFixed(2)),
          poops: newPoops,
          unlockedTiers,
          unlockedBreedTiers: mergeUnlockedBreedTier(prev.unlockedBreedTiers, prev.breed, tier.id),
          weightHistory,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [speed])

  // Smooth 60 FPS requestAnimationFrame loop for cat movement, yarn ball bounce physics, and dust puffs
  useEffect(() => {
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const s = stateRef.current

      // 1. Update Yarn Ball parabolic bounce physics
      const b = ballRef.current
      if (b.active) {
        let nx = b.x + b.vx * dt
        let ny = b.y + b.vy * dt
        let nvx = b.vx * (1 - 1.1 * dt)
        let nvy = b.vy * (1 - 1.1 * dt)
        let nz = b.z + b.vz * dt
        let nvz = b.vz - 280 * dt // gravity
        let bounces = b.bounces

        if (nx < 12) { nx = 12; nvx = Math.abs(nvx) * 0.75 }
        if (nx > 88) { nx = 88; nvx = -Math.abs(nvx) * 0.75 }
        if (ny < 60) { ny = 60; nvy = Math.abs(nvy) * 0.75 }
        if (ny > 86) { ny = 86; nvy = -Math.abs(nvy) * 0.75 }

        if (nz <= 0) {
          nz = 0
          if (Math.abs(nvz) > 28) {
            nvz = -nvz * 0.58
            bounces += 1
          } else {
            nvz = 0
          }
        }

        const nAngle = b.angle + nvx * dt * 8
        const nextBall: PhysicsBall = {
          ...b,
          x: nx,
          y: ny,
          vx: nvx,
          vy: nvy,
          z: nz,
          vz: nvz,
          bounces,
          angle: nAngle,
        }
        ballRef.current = nextBall
        setBall(nextBall)
      }

      // 2. Update Cat movement
      if (!s.lightsOn) {
        setPose('sleep')
        setIsMoving(false)
      } else {
        const tier = getBodyTier(s.weight, s.ageDays)
        const dest = laserRef.current.active && laserRef.current.pos
          ? laserRef.current.pos
          : ballRef.current.active
          ? { x: ballRef.current.x, y: ballRef.current.y }
          : targetPosRef.current

        if (!dest) {
          setIsMoving(false)
        } else {
          const cur = catPosRef.current
          const dx = dest.x - cur.x
          const dy = dest.y - cur.y
          const dist = Math.hypot(dx, dy)

          if (dist < 3.2) {
            setIsMoving(false)
            if (ballRef.current.active) {
              // Cat pounces & bats the ball!
              setPose('swat')
              setBounceKey((k) => k + 1)
              poseLockUntilRef.current = Date.now() + 750
              sound.playPop(640)
              ballRef.current = { ...ballRef.current, active: false }
              setBall(ballRef.current)
              targetPosRef.current = null

              setState((prev) => {
                const burnedWeight = Math.max(1.8, Number((prev.weight - 0.14).toFixed(2)))
                const nextTier = getBodyTier(burnedWeight, prev.ageDays)
                return {
                  ...prev,
                  weight: burnedWeight,
                  mood: Math.min(100, prev.mood + 14),
                  energy: Math.max(0, prev.energy - 7),
                  coins: prev.coins + 8,
                  totalPlays: prev.totalPlays + 1,
                  unlockedTiers: prev.unlockedTiers.includes(nextTier.id)
                    ? prev.unlockedTiers
                    : [...prev.unlockedTiers, nextTier.id],
                  unlockedBreedTiers: mergeUnlockedBreedTier(prev.unlockedBreedTiers, prev.breed, nextTier.id),
                }
              })
              addFeedback(dest.x, dest.y - 14, '撲球 -0.14kg・+8🪙', 'text-emerald-600')
            } else if (laserRef.current.active && laserRef.current.pos) {
              setPose('swat')
              laserBurnAccumRef.current += dt
              if (laserBurnAccumRef.current >= 0.45) {
                laserBurnAccumRef.current = 0
                sound.playPop(720)
                setState((prev) => {
                  const burnedWeight = Math.max(1.8, Number((prev.weight - 0.1).toFixed(2)))
                  const nextTier = getBodyTier(burnedWeight, prev.ageDays)
                  return {
                    ...prev,
                    weight: burnedWeight,
                    mood: Math.min(100, prev.mood + 6),
                    energy: Math.max(0, prev.energy - 4),
                    coins: prev.coins + 4,
                    totalPlays: prev.totalPlays + 1,
                    unlockedTiers: prev.unlockedTiers.includes(nextTier.id)
                      ? prev.unlockedTiers
                      : [...prev.unlockedTiers, nextTier.id],
                    unlockedBreedTiers: mergeUnlockedBreedTier(prev.unlockedBreedTiers, prev.breed, nextTier.id),
                  }
                })
                addFeedback(dest.x, dest.y - 12, '燃脂 -0.1kg・+4🪙', 'text-rose-600')
              }
            } else {
              targetPosRef.current = null
              if (Date.now() > poseLockUntilRef.current) {
                setPose('sit')
              }
            }
          } else {
            const isFast = laserRef.current.active || ballRef.current.active
            const speedPerSec = (isFast ? 52 : 24) * tier.moveSpeed
            const step = Math.min(speedPerSec * dt, dist)
            const nx = cur.x + (dx / dist) * step
            const ny = cur.y + (dy / dist) * step

            catPosRef.current = { x: nx, y: ny }
            setCatX(nx)
            setCatY(ny)
            setFacingLeft(dx < -0.2)
            setIsMoving(true)

            if (Date.now() > poseLockUntilRef.current) {
              setPose(isFast ? 'run' : 'walk')
            }

            // Spawn running dust puffs behind paws!
            if (isFast && now - lastDustTimeRef.current > 150) {
              lastDustTimeRef.current = now
              spawnDust(nx - Math.sign(dx) * 4, ny + 1)
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [addFeedback, spawnDust])

  // Autonomous idle AI (lively cat behaviors every 3.2 seconds)
  useEffect(() => {
    const aiTimer = setInterval(() => {
      const s = stateRef.current
      if (!s.lightsOn || laserRef.current.active || ballRef.current.active || Date.now() < poseLockUntilRef.current) {
        return
      }

      if (s.energy < 20) {
        setPose('sleep')
        targetPosRef.current = null
        return
      }

      if (s.hunger < 22) {
        setPose('alert')
        addFeedback(catPosRef.current.x, catPosRef.current.y - 18, '喵～肚子餓了！', 'text-orange-600')
        return
      }

      const roll = Math.random()
      const tier = getBodyTier(s.weight, s.ageDays)

      if (roll < 0.38) {
        targetPosRef.current = {
          x: 18 + Math.random() * 64,
          y: 62 + Math.random() * 20,
        }
      } else if (roll < 0.54) {
        setPose('groom')
      } else if (roll < 0.68) {
        setPose('wag')
      } else if (roll < 0.8) {
        setPose('stretch')
      } else if (roll < 0.92 && (tier.id === 'chubby' || tier.id === 'chonky')) {
        setPose('belly')
      } else {
        setPose('sit')
      }
    }, 3200)

    return () => clearInterval(aiTimer)
  }, [addFeedback])

  // Interaction handlers
  const handleTapCat = (area: 'head' | 'belly') => {
    if (!state.lightsOn) {
      addFeedback(catX, catY - 16, 'Zzz… 正在熟睡', 'text-indigo-300')
      return
    }

    targetPosRef.current = null
    setBounceKey((k) => k + 1)
    if (area === 'head') {
      setPose('happy')
      poseLockUntilRef.current = Date.now() + 1500
      sound.playPurr()
      addFeedback(catX, catY - 22, '♥ 呼嚕呼嚕', 'text-rose-500')
    } else {
      if (Math.random() < 0.72) {
        setPose('belly')
        sound.playMeow(1.15)
        addFeedback(catX, catY - 20, '翻肚撒嬌 💕', 'text-pink-500')
      } else {
        setPose('swat')
        sound.playPop(480)
        addFeedback(catX, catY - 20, '別亂戳啦！🐾', 'text-amber-700')
      }
      poseLockUntilRef.current = Date.now() + 1500
    }

    setState((prev) => ({
      ...prev,
      mood: Math.min(100, prev.mood + 6),
      totalPets: prev.totalPets + 1,
    }))
  }

  const handleTapRoom = (xPct: number, yPct: number) => {
    if (!state.lightsOn) return
    targetPosRef.current = { x: xPct, y: Math.max(60, Math.min(84, yPct)) }
  }

  const handleFeed = (food: FoodItem) => {
    if (state.coins < food.cost) return
    setShowFeed(false)

    const weightGain = Number((food.calories * 0.012).toFixed(2))

    sound.playEat()
    setIsEating(true)
    setPose('happy')
    setBounceKey((k) => k + 1)
    poseLockUntilRef.current = Date.now() + 1500

    // Launch flying snack animation into the cat's mouth!
    setFlyingFood({ id: Date.now(), emoji: food.emoji, x: catX, y: catY - 12 })
    setTimeout(() => setFlyingFood(null), 680)
    setTimeout(() => setIsEating(false), 1150)

    setState((prev) => {
      const newWeight = Number(Math.min(10.5, prev.weight + weightGain).toFixed(2))
      const newTier = getBodyTier(newWeight, prev.ageDays)
      const prevTier = getBodyTier(prev.weight, prev.ageDays)

      if (newTier.id !== prevTier.id && newWeight > prev.weight) {
        setTimeout(() => {
          sound.playSparkle()
          addFeedback(50, 42, `體態變化：${newTier.emoji} ${newTier.label}！`, 'text-rose-600')
        }, 450)
      }

      return {
        ...prev,
        lightsOn: true,
        coins: prev.coins - food.cost,
        hunger: Math.min(100, prev.hunger + food.hunger),
        mood: Math.min(100, prev.mood + food.mood),
        weight: newWeight,
        totalMeals: prev.totalMeals + 1,
        totalSnacks: food.id === 'treat' || food.id === 'can' ? prev.totalSnacks + 1 : prev.totalSnacks,
        unlockedTiers: prev.unlockedTiers.includes(newTier.id)
          ? prev.unlockedTiers
          : [...prev.unlockedTiers, newTier.id],
        unlockedBreedTiers: mergeUnlockedBreedTier(prev.unlockedBreedTiers, prev.breed, newTier.id),
        weightHistory: [
          ...prev.weightHistory.slice(-29),
          { day: Number(prev.ageDays.toFixed(2)), weight: newWeight },
        ],
      }
    })

    addFeedback(catX, catY - 22, `${food.emoji} +${weightGain.toFixed(2)}kg`, 'text-orange-600')
  }

  const handleTossBall = () => {
    if (!state.lightsOn) {
      addFeedback(50, 50, '先開燈叫醒貓咪再玩喔！', 'text-amber-300')
      return
    }
    if (state.energy < 10) {
      setPose('sleep')
      addFeedback(catX, catY - 18, '太累了想睡覺…💤', 'text-sky-600')
      return
    }

    setLaserMode(false)
    sound.playPop(520)
    const dir = catPosRef.current.x > 50 ? -1 : 1
    const newBall: PhysicsBall = {
      active: true,
      x: catPosRef.current.x + dir * 10,
      y: catPosRef.current.y,
      vx: dir * (48 + Math.random() * 28),
      vy: (Math.random() - 0.5) * 24,
      bounces: 0,
      z: 24,
      vz: 115,
      angle: 0,
    }
    ballRef.current = newBall
    setBall(newBall)
  }

  const handleToggleLaser = () => {
    if (!state.lightsOn) {
      addFeedback(50, 50, '先開燈才能玩雷射筆喔！', 'text-amber-300')
      return
    }
    ballRef.current = { ...ballRef.current, active: false }
    setBall(ballRef.current)
    setLaserMode((prev) => {
      const next = !prev
      if (next) {
        sound.playPop(780)
        setLaserPos({ x: 50, y: 70 })
      } else {
        setLaserPos(null)
      }
      return next
    })
  }

  const handleScoopPoop = (poopId?: number) => {
    if (state.poops.length === 0) {
      sound.playSparkle()
      setPose('groom')
      setBounceKey((k) => k + 1)
      poseLockUntilRef.current = Date.now() + 1400
      setState((prev) => ({
        ...prev,
        hygiene: Math.min(100, prev.hygiene + 18),
        mood: Math.min(100, prev.mood + 6),
      }))
      addFeedback(catX, catY - 18, '✨ 梳毛香噴噴！', 'text-emerald-600')
      return
    }

    sound.playSparkle()
    setState((prev) => {
      const remaining = poopId ? prev.poops.filter((p) => p.id !== poopId) : []
      const cleanedCount = prev.poops.length - remaining.length
      return {
        ...prev,
        poops: remaining,
        hygiene: Math.min(100, prev.hygiene + cleanedCount * 22),
        coins: prev.coins + cleanedCount * 3,
      }
    })
    addFeedback(catX, catY - 18, '✨ 剷砂完成！+3🪙', 'text-emerald-600')
  }

  const handleToggleLights = () => {
    sound.playPop(state.lightsOn ? 380 : 620)
    setLaserMode(false)
    ballRef.current = { ...ballRef.current, active: false }
    setBall(ballRef.current)
    setState((prev) => ({ ...prev, lightsOn: !prev.lightsOn }))
    if (state.lightsOn) {
      setPose('sleep')
      addFeedback(catX, catY - 18, '晚安 Zzz 🌙', 'text-indigo-200')
    } else {
      setPose('stretch')
      poseLockUntilRef.current = Date.now() + 1400
      addFeedback(catX, catY - 18, '早安伸懶腰 ☀️', 'text-amber-600')
    }
  }

  const handleCycleSpeed = () => {
    const order: GameSpeed[] = [1, 2, 4, 0]
    const next = order[(order.indexOf(speed) + 1) % order.length]
    setSpeed(next)
    sound.playPop(500 + next * 60)
  }

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      sound.muted = next
      return next
    })
  }

  const handleSelectBreed = (newBreed: BreedId) => {
    sound.playSparkle()
    sound.playMeow(1.08)
    const info = getBreedInfo(newBreed)
    setBounceKey((k) => k + 1)
    setPose('happy')
    poseLockUntilRef.current = Date.now() + 1400
    setProfileTab(null)

    setState((prev) => {
      const isDefaultName = CAT_BREEDS.some((b) => b.defaultPetName === prev.name)
      const tier = getBodyTier(prev.weight, prev.ageDays)
      return {
        ...prev,
        breed: newBreed,
        name: isDefaultName ? info.defaultPetName : prev.name,
        unlockedBreedTiers: mergeUnlockedBreedTier(prev.unlockedBreedTiers, newBreed, tier.id),
      }
    })
    addFeedback(catX, catY - 22, `歡迎 ${info.name}「${info.defaultPetName}」！✨`, 'text-amber-700')
  }

  return (
    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100 sm:p-4">
      <div className="relative w-full h-full sm:max-w-[420px] sm:max-h-[820px] sm:rounded-[2.25rem] sm:shadow-[0_24px_60px_-12px_rgba(120,53,15,0.28)] sm:border-[6px] sm:border-white bg-amber-50 flex flex-col overflow-hidden">
        <TopHud
          state={state}
          speed={speed}
          muted={muted}
          onCycleSpeed={handleCycleSpeed}
          onToggleMute={handleToggleMute}
          onOpenProfile={() => setProfileTab('profile')}
        />

        <RoomScene
          state={state}
          catX={catX}
          catY={catY}
          facingLeft={facingLeft}
          pose={pose}
          isEating={isEating}
          isMoving={isMoving}
          bounceKey={bounceKey}
          ball={ball}
          laserMode={laserMode}
          laserPos={laserPos}
          dustPuffs={dustPuffs}
          flyingFood={flyingFood}
          feedbacks={feedbacks}
          onTapCat={handleTapCat}
          onTapRoom={handleTapRoom}
          onMoveLaser={(x, y) => setLaserPos({ x, y })}
          onScoopPoop={(id) => handleScoopPoop(id)}
          onTapBowl={() => setShowFeed(true)}
          onExitLaser={() => {
            setLaserMode(false)
            setLaserPos(null)
          }}
        />

        <nav className="relative z-20 px-3 pt-2.5 pb-4 bg-white/95 backdrop-blur-md border-t border-amber-200/80 shadow-[0_-6px_20px_rgba(180,83,9,0.06)]">
          <div className="grid grid-cols-6 gap-1.5">
            <DockButton
              icon={<Utensils className="w-5 h-5" />}
              label="餵食"
              color="bg-orange-100 text-orange-600"
              onClick={() => setShowFeed(true)}
            />
            <DockButton
              icon={<CircleDot className="w-5 h-5" />}
              label="丟球"
              color="bg-amber-100 text-amber-700"
              onClick={handleTossBall}
            />
            <DockButton
              icon={<Crosshair className="w-5 h-5" />}
              label="雷射"
              active={laserMode}
              color="bg-rose-100 text-rose-600"
              onClick={handleToggleLaser}
            />
            <DockButton
              icon={<Sparkles className="w-5 h-5" />}
              label={state.poops.length > 0 ? `剷砂(${state.poops.length})` : '梳毛'}
              badge={state.poops.length > 0}
              color="bg-emerald-100 text-emerald-600"
              onClick={() => handleScoopPoop()}
            />
            <DockButton
              icon={state.lightsOn ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              label={state.lightsOn ? '睡覺' : '開燈'}
              color={state.lightsOn ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-200 text-amber-800'}
              onClick={handleToggleLights}
            />
            <DockButton
              icon={<BookOpen className="w-5 h-5" />}
              label="圖鑑"
              color="bg-purple-100 text-purple-600"
              onClick={() => setProfileTab('breeds')}
            />
          </div>
        </nav>

        {showFeed && (
          <FeedModal
            coins={state.coins}
            currentWeight={state.weight}
            onFeed={handleFeed}
            onClose={() => setShowFeed(false)}
          />
        )}

        {profileTab && (
          <ProfileModal
            state={state}
            initialTab={profileTab}
            onRename={(newName) => setState((prev) => ({ ...prev, name: newName }))}
            onSelectBreed={handleSelectBreed}
            onReset={() => {
              const fresh = createInitialState(state.breed)
              setState(fresh)
              catPosRef.current = { x: 50, y: 74 }
              targetPosRef.current = null
              setCatX(50)
              setCatY(74)
              setPose('sit')
              setLaserMode(false)
              ballRef.current = { active: false, x: 50, y: 74, vx: 0, vy: 0, bounces: 0, z: 0, vz: 0, angle: 0 }
              setBall(ballRef.current)
            }}
            onClose={() => setProfileTab(null)}
          />
        )}
      </div>
    </div>
  )
}

interface DockButtonProps {
  icon: React.ReactNode
  label: string
  color: string
  active?: boolean
  badge?: boolean
  onClick: () => void
}

const DockButton: React.FC<DockButtonProps> = ({
  icon,
  label,
  color,
  active,
  badge,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-2xl transition active:scale-90 ${
      active
        ? 'bg-rose-500 text-white shadow-md ring-2 ring-rose-300'
        : `${color} hover:brightness-95`
    }`}
  >
    {badge && (
      <span className="absolute top-1 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-ping" />
    )}
    {icon}
    <span className="text-[10px] font-black leading-none">{label}</span>
  </button>
)
