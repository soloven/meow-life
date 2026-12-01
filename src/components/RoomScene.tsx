import React, { useEffect, useRef, useState } from 'react'
import { BallState, CatPose, CatState, FloatingFeedback } from '../types'
import { getBodyTier, getGrowthStage, getSmoothBodyScale } from '../game/constants'

export interface DustPuff {
  id: number
  x: number
  y: number
}

export interface FlyingFood {
  id: number
  emoji: string
  x: number
  y: number
}

interface RoomSceneProps {
  state: CatState
  catX: number // percentage 14-86
  catY: number // percentage 60-84
  facingLeft: boolean
  pose: CatPose
  isEating: boolean
  isMoving: boolean
  bounceKey: number
  ball: BallState & { z?: number; angle?: number }
  laserMode: boolean
  laserPos: { x: number; y: number } | null
  dustPuffs: DustPuff[]
  flyingFood: FlyingFood | null
  feedbacks: FloatingFeedback[]
  onTapCat: (area: 'head' | 'belly') => void
  onTapRoom: (xPct: number, yPct: number) => void
  onMoveLaser: (xPct: number, yPct: number) => void
  onScoopPoop: (poopId: number) => void
  onTapBowl: () => void
  onExitLaser: () => void
}

// Multi-frame choreography using ONLY the user's 12 original sprites!
const FRAME_SEQUENCES: Record<CatPose, { frames: CatPose[]; intervalMs: number }> = {
  sit: { frames: ['sit', 'wag', 'sit', 'sit'], intervalMs: 950 },
  walk: { frames: ['walk', 'run'], intervalMs: 260 },
  run: { frames: ['run', 'walk'], intervalMs: 150 },
  belly: { frames: ['belly'], intervalMs: 800 },
  swat: { frames: ['swat', 'play_ball', 'swat'], intervalMs: 210 },
  play_ball: { frames: ['play_ball', 'swat', 'run'], intervalMs: 200 },
  alert: { frames: ['alert', 'sit'], intervalMs: 360 },
  wag: { frames: ['wag', 'sit'], intervalMs: 320 },
  sleep: { frames: ['sleep'], intervalMs: 1200 },
  stretch: { frames: ['stretch'], intervalMs: 1000 },
  groom: { frames: ['groom', 'sit', 'groom'], intervalMs: 420 },
  happy: { frames: ['happy', 'wag'], intervalMs: 360 },
}

export const RoomScene: React.FC<RoomSceneProps> = ({
  state,
  catX,
  catY,
  facingLeft,
  pose,
  isEating,
  isMoving,
  bounceKey,
  ball,
  laserMode,
  laserPos,
  dustPuffs,
  flyingFood,
  feedbacks,
  onTapCat,
  onTapRoom,
  onMoveLaser,
  onScoopPoop,
  onTapBowl,
  onExitLaser,
}) => {
  const roomRef = useRef<HTMLDivElement>(null)
  const [frameIdx, setFrameIdx] = useState(0)

  // Cycle frames smoothly based on current action (or chewing sequence when eating)
  useEffect(() => {
    setFrameIdx(0)
    const seq = isEating
      ? { frames: ['happy', 'groom'] as CatPose[], intervalMs: 230 }
      : FRAME_SEQUENCES[pose]

    if (seq.frames.length <= 1) return
    const timer = setInterval(() => {
      setFrameIdx((i) => (i + 1) % seq.frames.length)
    }, seq.intervalMs)
    return () => clearInterval(timer)
  }, [pose, isEating])

  const activeFrames = isEating ? (['happy', 'groom'] as CatPose[]) : FRAME_SEQUENCES[pose].frames
  const currentSprite: CatPose = activeFrames[frameIdx % activeFrames.length]

  const stage = getGrowthStage(state.ageDays)
  const tier = getBodyTier(state.weight, state.ageDays)
  const { scaleX, scaleY } = getSmoothBodyScale(state.weight, state.ageDays)
  const isChonky = tier.id === 'chonky' || tier.id === 'chubby'

  // Pick expressive physical motion class for the original sprite!
  const getMotionClass = () => {
    if (isEating) return 'cat-chew-head'
    if (pose === 'sleep') return 'cat-sleep-breathe'
    if (pose === 'run') return isChonky ? 'cat-chonky-waddle' : 'cat-run-gallop'
    if (pose === 'walk' || isMoving) return isChonky ? 'cat-chonky-waddle' : 'cat-walk-bob'
    if (pose === 'belly') return 'cat-belly-rock'
    if (pose === 'happy') return 'cat-happy-bounce'
    if (pose === 'swat' || pose === 'play_ball') return 'cat-swat-lunge'
    if (pose === 'stretch') return 'cat-stretch-arch'
    if (pose === 'groom') return 'cat-head-lick'
    if (pose === 'alert') return 'cat-alert-shake'
    return 'cat-breathe'
  }

  const getRelativePct = (clientX: number, clientY: number) => {
    const rect = roomRef.current?.getBoundingClientRect()
    if (!rect) return { x: 50, y: 72 }
    const x = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100))
    const y = Math.max(48, Math.min(86, ((clientY - rect.top) / rect.height) * 100))
    return { x, y }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const { x, y } = getRelativePct(e.clientX, e.clientY)
    if (laserMode) {
      onMoveLaser(x, y)
    } else {
      onTapRoom(x, y)
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!laserMode) return
    const { x, y } = getRelativePct(e.clientX, e.clientY)
    onMoveLaser(x, y)
  }

  const ballZ = ball.z ?? 0
  const ballAngle = ball.angle ?? 0

  return (
    <div
      ref={roomRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      className={`relative flex-1 w-full overflow-hidden transition-colors duration-700 ${
        laserMode ? 'cursor-crosshair' : 'cursor-pointer'
      }`}
    >
      {/* Wall Background */}
      <div
        className={`absolute inset-x-0 top-0 h-[58%] transition-colors duration-700 ${
          state.lightsOn
            ? 'bg-gradient-to-b from-[#fff5e4] via-[#ffedd5] to-[#fde6c4]'
            : 'bg-gradient-to-b from-[#1e293b] via-[#273549] to-[#334155]'
        }`}
      />

      {/* Baseboard trim */}
      <div
        className={`absolute inset-x-0 top-[57%] h-3 border-y transition-colors duration-700 ${
          state.lightsOn
            ? 'bg-[#f5d0a9] border-[#e7b887]'
            : 'bg-[#3b4a62] border-[#475569]'
        }`}
      />

      {/* Wooden Floor */}
      <div
        className={`absolute inset-x-0 top-[58%] bottom-0 transition-colors duration-700 ${
          state.lightsOn
            ? 'bg-gradient-to-b from-[#f3cfa6] via-[#ebbf8f] to-[#e0af7a]'
            : 'bg-gradient-to-b from-[#2c374b] via-[#242e3f] to-[#1e2636]'
        }`}
      >
        <div className="w-full h-full opacity-15 bg-[repeating-linear-gradient(0deg,transparent,transparent_28px,#78350f_29px)]" />
      </div>

      {/* Sunny / Starry Window */}
      <div className="absolute top-[7%] left-1/2 -translate-x-1/2 w-[56%] h-[34%] rounded-2xl border-[6px] border-[#e8b98a] shadow-inner overflow-hidden bg-sky-200 pointer-events-none">
        <div
          className={`w-full h-full transition-colors duration-700 relative ${
            state.lightsOn
              ? 'bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100'
              : 'bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900'
          }`}
        >
          {state.lightsOn ? (
            <>
              <div className="absolute top-3 right-5 w-8 h-8 rounded-full bg-amber-200 shadow-[0_0_24px_#fde68a]" />
              <div className="absolute top-6 left-4 w-12 h-4 bg-white/80 rounded-full" />
              <div className="absolute top-11 left-12 w-10 h-3.5 bg-white/70 rounded-full" />
            </>
          ) : (
            <>
              <div className="absolute top-3 right-5 w-7 h-7 rounded-full bg-amber-100 shadow-[0_0_16px_#fef3c7]" />
              <div className="absolute top-5 left-6 w-1.5 h-1.5 rounded-full bg-amber-100 animate-pulse" />
              <div className="absolute top-10 left-14 w-1 h-1 rounded-full bg-white animate-pulse" />
              <div className="absolute top-7 left-24 w-1.5 h-1.5 rounded-full bg-amber-200 animate-pulse" />
            </>
          )}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 bg-[#e8b98a]" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-[#e8b98a]" />
        </div>
      </div>

      {/* Warm Sunlight Beam */}
      {state.lightsOn && (
        <div
          className="absolute top-[41%] left-1/2 -translate-x-1/2 w-[72%] h-[36%] pointer-events-none opacity-25"
          style={{
            background: 'linear-gradient(180deg, rgba(254,243,199,0.9) 0%, rgba(254,243,199,0) 100%)',
            clipPath: 'polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)',
          }}
        />
      )}

      {/* Cozy Oval Rug */}
      <div
        className={`absolute top-[64%] left-1/2 -translate-x-1/2 w-[72%] h-[22%] rounded-[50%] border-4 pointer-events-none transition-opacity duration-700 ${
          state.lightsOn
            ? 'bg-[#fff7ed]/85 border-[#fdba74]/70 shadow-sm'
            : 'bg-[#475569]/45 border-[#64748b]/40'
        }`}
      />

      {/* Potted Plant */}
      <div className="absolute top-[43%] left-[5%] text-4xl pointer-events-none drop-shadow-sm select-none">
        🪴
      </div>

      {/* Cat Bed */}
      <div className="absolute top-[52%] right-[5%] w-20 h-10 rounded-[50%] bg-rose-200/90 border-4 border-rose-300 shadow-sm pointer-events-none flex items-center justify-center">
        <div className="w-12 h-5 rounded-[50%] bg-rose-100/80" />
      </div>

      {/* Food Bowl */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onTapBowl()
        }}
        title="點擊餵食"
        className="absolute bottom-[10%] left-[8%] z-10 flex flex-col items-center active:scale-95 transition"
      >
        <div className="relative w-14 h-7 rounded-b-2xl rounded-t-md bg-orange-400 border-2 border-orange-600 shadow-md flex items-center justify-center">
          <div className="absolute -top-1.5 inset-x-1 h-3 rounded-full bg-amber-900/80 overflow-hidden flex items-center justify-center">
            {state.hunger > 35 && <div className="w-8 h-2 rounded-full bg-amber-500" />}
          </div>
          <span className="text-[10px] font-black text-white mt-1">碗</span>
        </div>
      </button>

      {/* Poops on the floor */}
      {state.poops.map((poop) => (
        <button
          key={poop.id}
          onClick={(e) => {
            e.stopPropagation()
            onScoopPoop(poop.id)
          }}
          style={{ left: `${poop.x}%`, top: `${poop.y}%` }}
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 text-2xl hover:scale-125 active:scale-90 transition animate-bounce"
          title="點擊剷掉便便"
        >
          💩
        </button>
      ))}

      {/* Running Dust Puffs */}
      {dustPuffs.map((puff) => (
        <div
          key={puff.id}
          style={{ left: `${puff.x}%`, top: `${puff.y}%` }}
          className="absolute z-10 w-5 h-5 rounded-full bg-amber-100/90 border border-amber-300/60 pointer-events-none animate-dust-puff"
        />
      ))}

      {/* Parabolic Bouncing Yarn Ball with Ground Shadow */}
      {ball.active && (
        <>
          <div
            style={{
              left: `${ball.x}%`,
              top: `${ball.y + 1.5}%`,
              transform: `translate(-50%, -50%) scale(${Math.max(0.45, 1 - ballZ / 90)})`,
            }}
            className="absolute z-10 w-8 h-2.5 rounded-full bg-amber-950/25 blur-[1px] pointer-events-none"
          />
          <div
            style={{
              left: `${ball.x}%`,
              top: `${ball.y}%`,
              transform: `translate(-50%, calc(-50% - ${ballZ}px)) rotate(${ballAngle}deg)`,
            }}
            className="absolute z-20 text-3xl pointer-events-none drop-shadow-md select-none"
          >
            🧶
          </div>
        </>
      )}

      {/* Flying Food Snack into Cat's Mouth */}
      {flyingFood && (
        <div
          key={flyingFood.id}
          style={{ left: `${flyingFood.x}%`, top: `${flyingFood.y}%` }}
          className="absolute z-30 text-3xl pointer-events-none animate-food-arc"
        >
          {flyingFood.emoji}
        </div>
      )}

      {/* Red Laser Dot */}
      {laserMode && laserPos && (
        <div
          style={{ left: `${laserPos.x}%`, top: `${laserPos.y}%` }}
          className="absolute z-30 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-red-500 shadow-[0_0_16px_5px_rgba(239,68,68,0.9)] pointer-events-none animate-pulse"
        />
      )}

      {/* Laser Mode Exit Pill */}
      {laserMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-rose-600/95 text-white px-3.5 py-1.5 rounded-full shadow-lg text-xs font-extrabold">
          <span>🔴 在畫面滑動逗貓減肥！</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onExitLaser()
            }}
            className="bg-white text-rose-600 px-2 py-0.5 rounded-full text-[11px] font-black active:scale-95"
          >
            結束
          </button>
        </div>
      )}

      {/* YOUR ORIGINAL 12-POSE BENGAL CAT — WITH FULL MULTI-FRAME & SQUASH-STRETCH MOTION! */}
      <div
        style={{
          left: `${catX}%`,
          top: `${catY}%`,
          zIndex: 20,
        }}
        className="absolute -translate-x-1/2 -translate-y-[82%]"
      >
        {/* Ground Shadow scales with chubbiness & shrinks slightly when hopping */}
        <div
          style={{
            transform: `translateX(-50%) scaleX(${(scaleX * stage.baseSize).toFixed(2)})`,
          }}
          className="absolute bottom-2 left-1/2 w-24 h-5 rounded-[50%] bg-amber-950/20 blur-[2px] pointer-events-none transition-transform duration-500"
        />

        {/* Flip + Growth + Smooth Chubbiness Layer */}
        <div
          style={{
            transform: `scale(${(facingLeft ? -1 : 1) * stage.baseSize * scaleX}, ${stage.baseSize * scaleY})`,
            transformOrigin: 'bottom center',
          }}
          className="relative w-36 h-36 transition-transform duration-500 ease-out"
        >
          {/* Squash-and-Stretch Pop Wrapper on Tap / Action */}
          <div key={bounceKey} className="w-full h-full animate-pop-squash">
            {/* Continuous Action Physics Layer (Gallop, Waddle, Rock, Lunge, Chew, Breathe) */}
            <div className={`w-full h-full ${getMotionClass()}`}>
              <img
                src={`./sprites/${state.breed}/${currentSprite}.png`}
                alt="貓咪"
                draggable={false}
                className="w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(120,53,15,0.2)] select-none pointer-events-none"
              />
            </div>
          </div>

          {/* Direct Touch Hitboxes: Head vs Belly */}
          {!laserMode && (
            <>
              <button
                aria-label="摸摸頭"
                onClick={(e) => {
                  e.stopPropagation()
                  onTapCat('head')
                }}
                className="absolute top-[10%] left-[15%] w-[70%] h-[42%] rounded-full bg-transparent"
              />
              <button
                aria-label="戳戳肚子"
                onClick={(e) => {
                  e.stopPropagation()
                  onTapCat('belly')
                }}
                className="absolute bottom-[8%] left-[15%] w-[70%] h-[42%] rounded-full bg-transparent"
              />
            </>
          )}
        </div>

        {/* Dynamic Animated Overlays around Original Sprite */}
        {pose === 'sleep' && !isEating && (
          <div className="absolute -top-2 right-1 pointer-events-none select-none font-black text-indigo-400">
            <span className="inline-block text-base cat-zzz-1">Z</span>
            <span className="inline-block text-xs ml-1 cat-zzz-2">z</span>
          </div>
        )}
        {(pose === 'happy' || isEating) && (
          <div className="absolute -top-3 inset-x-0 flex justify-between px-1 pointer-events-none select-none">
            <span className="text-base cat-heart-1">💖</span>
            <span className="text-sm cat-heart-2">✨</span>
          </div>
        )}
        {(pose === 'swat' || pose === 'play_ball') && (
          <div className="absolute top-4 -right-3 text-xl animate-ping pointer-events-none select-none">
            💥
          </div>
        )}
        {isMoving && tier.id === 'chonky' && (
          <div className="absolute -top-2 right-0 text-lg animate-bounce pointer-events-none">
            💦
          </div>
        )}
      </div>

      {/* Floating Feedback Particles */}
      {feedbacks.map((fb) => (
        <div
          key={fb.id}
          style={{ left: `${fb.x}%`, top: `${fb.y}%` }}
          className={`absolute z-30 pointer-events-none font-black text-sm whitespace-nowrap drop-shadow-sm animate-float-up ${
            fb.color || 'text-amber-900'
          }`}
        >
          {fb.text}
        </div>
      ))}

      {/* Night Overlay Tint */}
      {!state.lightsOn && (
        <div className="absolute inset-0 bg-indigo-950/25 pointer-events-none transition-opacity duration-700" />
      )}
    </div>
  )
}
