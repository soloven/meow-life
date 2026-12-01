import React from 'react'
import { Coins, Pause, Play, Volume2, VolumeX, FastForward, Sparkles } from 'lucide-react'
import { CatState, GameSpeed } from '../types'
import { getBodyTier, getGrowthStage } from '../game/constants'

interface TopHudProps {
  state: CatState
  speed: GameSpeed
  muted: boolean
  onCycleSpeed: () => void
  onToggleMute: () => void
  onOpenProfile: () => void
}

const STAT_CONFIG = [
  { key: 'hunger' as const, label: '飽食', emoji: '🍖', bar: 'bg-orange-400', low: 'bg-rose-500' },
  { key: 'mood' as const, label: '心情', emoji: '💛', bar: 'bg-amber-400', low: 'bg-rose-500' },
  { key: 'energy' as const, label: '體力', emoji: '⚡', bar: 'bg-sky-400', low: 'bg-rose-500' },
  { key: 'hygiene' as const, label: '清潔', emoji: '✨', bar: 'bg-emerald-400', low: 'bg-rose-500' },
]

export const TopHud: React.FC<TopHudProps> = ({
  state,
  speed,
  muted,
  onCycleSpeed,
  onToggleMute,
  onOpenProfile,
}) => {
  const stage = getGrowthStage(state.ageDays)
  const tier = getBodyTier(state.weight, state.ageDays)
  const dayNum = Math.floor(state.ageDays) + 1

  return (
    <header className="relative z-20 px-3 pt-3 pb-2 bg-gradient-to-b from-amber-50/95 via-amber-50/85 to-transparent">
      {/* Row 1: Identity + Weight Pill + Coins + Controls */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-2 bg-white/90 backdrop-blur-sm pl-2 pr-3 py-1.5 rounded-full shadow-sm border border-amber-200/80 active:scale-95 transition"
        >
          <span className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden p-0.5 shrink-0">
            <img
              src={`./sprites/${state.breed}/happy.png`}
              alt={state.name}
              className="w-full h-full object-contain"
            />
          </span>
          <div className="text-left leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm text-amber-950">{state.name}</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                第{dayNum}天・{stage.label}
              </span>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <span className={`text-[11px] font-bold px-1.5 py-0.2 rounded-full border ${tier.colorClass}`}>
                {tier.emoji} {state.weight.toFixed(1)}kg・{tier.label}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          {/* Coins */}
          <div className="flex items-center gap-1 bg-white/90 px-2.5 py-1.5 rounded-full shadow-sm border border-amber-200/80 text-amber-800 font-extrabold text-xs">
            <Coins className="w-3.5 h-3.5 text-amber-500" />
            <span>{state.coins}</span>
          </div>

          {/* Speed Toggle (Accelerated Mode) */}
          <button
            onClick={onCycleSpeed}
            title="切換時間倍速（加速模式）"
            className={`flex items-center gap-0.5 px-2.5 py-1.5 rounded-full shadow-sm border font-extrabold text-xs active:scale-95 transition ${
              speed === 0
                ? 'bg-slate-200 text-slate-700 border-slate-300'
                : speed === 4
                ? 'bg-rose-500 text-white border-rose-500'
                : speed === 2
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-white/90 text-amber-800 border-amber-200'
            }`}
          >
            {speed === 0 ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>暫停</span>
              </>
            ) : speed === 1 ? (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>1x</span>
              </>
            ) : (
              <>
                <FastForward className="w-3.5 h-3.5" />
                <span>{speed}x</span>
              </>
            )}
          </button>

          {/* Mute Toggle */}
          <button
            onClick={onToggleMute}
            title={muted ? '開啟音效' : '靜音'}
            className="p-1.5 rounded-full bg-white/90 shadow-sm border border-amber-200/80 text-amber-800 active:scale-95 transition"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: 4 Stat Bars */}
      <div className="grid grid-cols-4 gap-1.5 bg-white/85 backdrop-blur-sm p-2 rounded-2xl shadow-sm border border-amber-200/70">
        {STAT_CONFIG.map((s) => {
          const val = Math.round(state[s.key])
          const isLow = val < 25
          return (
            <div key={s.key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-950/80 px-0.5">
                <span>
                  {s.emoji} {s.label}
                </span>
                <span className={isLow ? 'text-rose-600 font-black animate-pulse' : ''}>{val}</span>
              </div>
              <div className="h-2 w-full bg-amber-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isLow ? s.low : s.bar}`}
                  style={{ width: `${Math.max(4, Math.min(100, val))}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Helpful Chubby Tip Banner if very chonky */}
      {tier.id === 'chonky' && (
        <div className="mt-1.5 flex items-center justify-center gap-1.5 bg-rose-50/95 border border-rose-200 text-rose-700 text-[11px] font-bold py-1 px-3 rounded-full shadow-sm">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>變成圓滾滾胖貓啦！多陪牠玩球或追雷射點可以減肥喔～</span>
        </div>
      )}
    </header>
  )
}
