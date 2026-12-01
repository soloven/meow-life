import React, { useState } from 'react'
import { X, RotateCcw, Edit3, Check, Scale, Sparkles, Lock } from 'lucide-react'
import { BodyTierId, BreedId, CatPose, CatState } from '../types'
import {
  BODY_TIERS,
  CAT_BREEDS,
  countTotalUnlockedForms,
  getBodyTier,
  getBreedInfo,
  getGrowthStage,
  getPersonality,
  getSmoothBodyScale,
} from '../game/constants'

interface ProfileModalProps {
  state: CatState
  initialTab?: 'profile' | 'breeds' | 'showcase'
  onRename: (newName: string) => void
  onSelectBreed: (breed: BreedId) => void
  onReset: () => void
  onClose: () => void
}

// Each body tier uses a fitting iconic pose in the Encyclopedia for visual variety!
const TIER_POSE: Record<BodyTierId, CatPose> = {
  slim: 'run',
  fit: 'sit',
  chubby: 'happy',
  chonky: 'belly',
}

const SHOWCASE_POSES: { id: CatPose; label: string }[] = [
  { id: 'sit', label: '坐姿' },
  { id: 'happy', label: '開心' },
  { id: 'belly', label: '翻肚' },
  { id: 'sleep', label: '睡覺' },
]

export const ProfileModal: React.FC<ProfileModalProps> = ({
  state,
  initialTab = 'breeds',
  onRename,
  onSelectBreed,
  onReset,
  onClose,
}) => {
  const [tab, setTab] = useState<'profile' | 'breeds' | 'showcase'>(initialTab)
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(state.name)
  const [confirmReset, setConfirmReset] = useState(false)
  const [previewPose, setPreviewPose] = useState<CatPose>('sit')

  const breedInfo = getBreedInfo(state.breed)
  const stage = getGrowthStage(state.ageDays)
  const tier = getBodyTier(state.weight, state.ageDays)
  const personality = getPersonality(state)
  const currentScale = getSmoothBodyScale(state.weight, state.ageDays)

  const totalUnlocked = countTotalUnlockedForms(state.unlockedBreedTiers)
  const totalPossible = CAT_BREEDS.length * BODY_TIERS.length // 7 * 4 = 28

  // Sparkline points for weight history
  const history = state.weightHistory.slice(-20)
  const minW = Math.min(2, ...history.map((h) => h.weight))
  const maxW = Math.max(7.5, ...history.map((h) => h.weight))
  const svgW = 280
  const svgH = 72

  const polylinePoints = history
    .map((pt, idx) => {
      const x = history.length === 1 ? svgW / 2 : (idx / (history.length - 1)) * (svgW - 16) + 8
      const y = svgH - 10 - ((pt.weight - minW) / Math.max(0.5, maxW - minW)) * (svgH - 22)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const handleSaveName = () => {
    const trimmed = draftName.trim()
    if (trimmed) onRename(trimmed)
    setEditing(false)
  }

  return (
    <div
      className="absolute inset-0 z-40 bg-amber-950/40 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full h-[88%] flex flex-col bg-amber-50 rounded-t-3xl shadow-2xl border-t-2 border-amber-200 animate-slide-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header + Tabs */}
        <div className="px-4 pt-4 pb-2.5 bg-amber-50/95 border-b border-amber-200/70 shrink-0">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <h2 className="text-lg font-black text-amber-950 flex items-center gap-1.5">
                📒 貓咪圖鑑與選貓
              </h2>
              <p className="text-[11px] font-bold text-amber-800/75">
                已收集 <span className="text-rose-600 font-black">{totalUnlocked} / {totalPossible}</span> 種品種與變胖造型！
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white text-amber-900 shadow-sm border border-amber-200 active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3-Tab Switcher */}
          <div className="grid grid-cols-3 gap-1.5 bg-amber-100/90 p-1 rounded-2xl">
            <button
              onClick={() => setTab('breeds')}
              className={`py-1.5 rounded-xl text-xs font-black transition ${
                tab === 'breeds'
                  ? 'bg-white text-amber-950 shadow-sm'
                  : 'text-amber-800/75 hover:text-amber-950'
              }`}
            >
              🐱 選貓＆圖鑑
            </button>
            <button
              onClick={() => setTab('showcase')}
              className={`py-1.5 rounded-xl text-xs font-black transition ${
                tab === 'showcase'
                  ? 'bg-white text-amber-950 shadow-sm'
                  : 'text-amber-800/75 hover:text-amber-950'
              }`}
            >
              🎈 變胖對比
            </button>
            <button
              onClick={() => setTab('profile')}
              className={`py-1.5 rounded-xl text-xs font-black transition ${
                tab === 'profile'
                  ? 'bg-white text-amber-950 shadow-sm'
                  : 'text-amber-800/75 hover:text-amber-950'
              }`}
            >
              📊 檔案紀錄
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 pb-8">
          {/* TAB 1: 7 BREEDS PICKER & 28-FORM CHUBBY ALBUM */}
          {tab === 'breeds' && (
            <div className="space-y-3">
              {CAT_BREEDS.map((b) => {
                const isSelected = state.breed === b.id
                const unlockedForBreed = state.unlockedBreedTiers[b.id] || []
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl p-3 border-2 transition ${
                      isSelected
                        ? 'bg-white border-amber-400 shadow-md ring-2 ring-amber-200/70'
                        : 'bg-white/90 border-amber-200/70 shadow-sm'
                    }`}
                  >
                    {/* Breed Header Row */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-12 h-12 rounded-2xl ${b.accentBg} border ${b.accentBorder} p-1 flex items-center justify-center shrink-0`}>
                          <img
                            src={`./sprites/${b.id}/happy.png`}
                            alt={b.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-black text-sm text-amber-950">{b.name}</span>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              {b.tag}
                            </span>
                            <span className="text-[10px] font-black text-amber-700">
                              {unlockedForBreed.length}/4
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-amber-900/65 mt-0.5 leading-snug">
                            {b.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectBreed(b.id)}
                        disabled={isSelected}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black transition active:scale-95 ${
                          isSelected
                            ? 'bg-amber-400 text-white cursor-default'
                            : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                        }`}
                      >
                        {isSelected ? '飼養中' : '切換'}
                      </button>
                    </div>

                    {/* 4 Body-Shape Forms Row (Shows actual Slim / Fit / Chubby / Chonky sprites!) */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {BODY_TIERS.map((t) => {
                        const unlocked = unlockedForBreed.includes(t.id)
                        const isCurrentForm = isSelected && tier.id === t.id
                        return (
                          <div
                            key={t.id}
                            className={`relative rounded-xl p-1.5 border text-center flex flex-col items-center justify-between ${
                              isCurrentForm
                                ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-300'
                                : unlocked
                                ? 'bg-amber-50/45 border-amber-200/70'
                                : 'bg-slate-100/70 border-slate-200/80'
                            }`}
                          >
                            <div className="relative w-12 h-11 flex items-center justify-center overflow-hidden">
                              <img
                                src={`./sprites/${b.id}/${TIER_POSE[t.id]}.png`}
                                alt={`${b.name} ${t.label}`}
                                style={{
                                  transform: `scale(${t.scaleX * 0.82}, ${t.scaleY * 0.82})`,
                                  transformOrigin: 'bottom center',
                                }}
                                className={`w-full h-full object-contain transition ${
                                  unlocked ? '' : 'brightness-0 opacity-20'
                                }`}
                              />
                              {!unlocked && (
                                <Lock className="w-3.5 h-3.5 text-slate-500/80 absolute" />
                              )}
                            </div>
                            <span
                              className={`text-[9px] font-black leading-tight mt-0.5 ${
                                unlocked ? 'text-amber-950' : 'text-slate-400'
                              }`}
                            >
                              {t.emoji} {t.label.slice(0, 4)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* TAB 2: CHUBBINESS TRANSFORMATION SHOWCASE */}
          {tab === 'showcase' && (
            <div className="space-y-3">
              <div className="bg-white rounded-2xl p-3.5 border border-amber-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-black text-amber-950 flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-500" /> {breedInfo.name}「{state.name}」變胖對比室
                    </h3>
                    <p className="text-[11px] font-semibold text-amber-800/70">
                      看看吃多變胖後的圓滾滾變化，點擊下方按鈕切換動作預覽！
                    </p>
                  </div>
                </div>

                {/* Pose Switcher Pills */}
                <div className="flex items-center gap-1.5 mb-3">
                  {SHOWCASE_POSES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPreviewPose(p.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition ${
                        previewPose === p.id
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* 2x2 Visual Comparison of Slim / Fit / Chubby / Chonky */}
                <div className="grid grid-cols-2 gap-2.5">
                  {BODY_TIERS.map((t) => {
                    const unlockedForBreed = state.unlockedBreedTiers[state.breed] || []
                    const unlocked = unlockedForBreed.includes(t.id)
                    const isCurrent = tier.id === t.id
                    return (
                      <div
                        key={t.id}
                        className={`rounded-2xl p-2.5 border-2 flex flex-col items-center text-center ${
                          isCurrent
                            ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                            : unlocked
                            ? 'bg-white border-amber-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between mb-1">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${t.colorClass}`}>
                            {t.emoji} {t.label}
                          </span>
                          {isCurrent && (
                            <span className="text-[9px] font-black bg-amber-500 text-white px-1.5 py-0.5 rounded-full">
                              目前
                            </span>
                          )}
                        </div>

                        <div className="relative w-28 h-24 flex items-end justify-center my-1 overflow-visible">
                          <img
                            src={`./sprites/${state.breed}/${previewPose}.png`}
                            alt={t.label}
                            style={{
                              transform: `scale(${t.scaleX * 0.85}, ${t.scaleY * 0.85})`,
                              transformOrigin: 'bottom center',
                            }}
                            className={`w-24 h-24 object-contain transition-transform duration-300 ${
                              unlocked ? '' : 'brightness-0 opacity-20'
                            }`}
                          />
                          {!unlocked && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <Lock className="w-5 h-5 text-slate-500 mb-0.5" />
                              <span className="text-[10px] font-black text-slate-500">尚未達成</span>
                            </div>
                          )}
                        </div>

                        <p className="text-[10px] font-semibold text-amber-900/70 leading-snug">
                          {unlocked ? t.description : '透過餵食肉泥或丟球運動來解鎖！'}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CAT PROFILE & WEIGHT CHART */}
          {tab === 'profile' && (
            <div>
              {/* Identity Card */}
              <div className="bg-white rounded-2xl p-3.5 border border-amber-200/80 shadow-sm mb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-16 h-16 ${breedInfo.accentBg} rounded-2xl p-1 border ${breedInfo.accentBorder} flex items-end justify-center overflow-hidden`}>
                      <img
                        src={`./sprites/${state.breed}/happy.png`}
                        alt="cat"
                        style={{
                          transform: `scale(${currentScale.scaleX * 0.85}, ${currentScale.scaleY * 0.85})`,
                          transformOrigin: 'bottom center',
                        }}
                        className="w-14 h-14 object-contain"
                      />
                    </div>
                    <div>
                      {editing ? (
                        <div className="flex items-center gap-1">
                          <input
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            maxLength={10}
                            autoFocus
                            className="w-28 px-2 py-0.5 text-sm font-black border-2 border-amber-400 rounded-lg bg-amber-50 text-amber-950 outline-none"
                          />
                          <button
                            onClick={handleSaveName}
                            className="p-1 rounded-lg bg-emerald-500 text-white"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-base font-black text-amber-950">{state.name}</span>
                          <button
                            onClick={() => setEditing(true)}
                            className="text-amber-600 hover:text-amber-800"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <div className="text-xs font-bold text-amber-800/80 mt-0.5">
                        {breedInfo.name}・第 {Math.floor(state.ageDays) + 1} 天（{stage.label}）
                      </div>
                      <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                        {personality.emoji} {personality.label}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-black text-amber-950">{state.weight.toFixed(1)} kg</div>
                    <span className={`inline-block text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${tier.colorClass}`}>
                      {tier.emoji} {tier.label}
                    </span>
                  </div>
                </div>

                <p className="text-xs font-semibold text-amber-900/70 mt-2.5 bg-amber-50 rounded-xl p-2">
                  {personality.desc}
                </p>

                <div className="grid grid-cols-4 gap-1.5 mt-2.5 text-center">
                  <div className="bg-amber-50/90 rounded-xl py-1.5">
                    <div className="text-xs font-black text-amber-950">{state.totalMeals}</div>
                    <div className="text-[10px] font-bold text-amber-700">進食次數</div>
                  </div>
                  <div className="bg-amber-50/90 rounded-xl py-1.5">
                    <div className="text-xs font-black text-amber-950">{state.totalSnacks}</div>
                    <div className="text-[10px] font-bold text-amber-700">零食肉泥</div>
                  </div>
                  <div className="bg-amber-50/90 rounded-xl py-1.5">
                    <div className="text-xs font-black text-amber-950">{state.totalPlays}</div>
                    <div className="text-[10px] font-bold text-amber-700">運動次數</div>
                  </div>
                  <div className="bg-amber-50/90 rounded-xl py-1.5">
                    <div className="text-xs font-black text-amber-950">{state.totalPets}</div>
                    <div className="text-[10px] font-bold text-amber-700">摸摸次數</div>
                  </div>
                </div>
              </div>

              {/* Weight History Chart */}
              <div className="bg-white rounded-2xl p-3.5 border border-amber-200/80 shadow-sm mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-amber-600" /> 體重變化曲線
                  </span>
                  <span className="text-[10px] font-bold text-amber-700">
                    近期 {history.length} 筆紀錄
                  </span>
                </div>
                <div className="w-full bg-amber-50/70 rounded-xl p-2 flex justify-center">
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-16 overflow-visible">
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                    {history.map((pt, idx) => {
                      const x = history.length === 1 ? svgW / 2 : (idx / (history.length - 1)) * (svgW - 16) + 8
                      const y = svgH - 10 - ((pt.weight - minW) / Math.max(0.5, maxW - minW)) * (svgH - 22)
                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={idx === history.length - 1 ? 4.5 : 2.5}
                          fill={idx === history.length - 1 ? '#e11d48' : '#d97706'}
                        />
                      )
                    })}
                  </svg>
                </div>
              </div>

              {/* Reset Button */}
              <div className="flex justify-center">
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-700 py-1.5 px-3"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> 重置全部存檔與圖鑑
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                    <span className="text-xs font-bold text-rose-700">確定要清空所有進度嗎？</span>
                    <button
                      onClick={() => {
                        onReset()
                        onClose()
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-black"
                    >
                      確定重置
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1 rounded-lg bg-white text-slate-600 text-xs font-bold border border-slate-200"
                    >
                      取消
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
