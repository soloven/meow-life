import React from 'react'
import { X, Flame, Coins } from 'lucide-react'
import { FoodItem } from '../types'
import { FOOD_ITEMS } from '../game/constants'

interface FeedModalProps {
  coins: number
  currentWeight: number
  onFeed: (food: FoodItem) => void
  onClose: () => void
}

export const FeedModal: React.FC<FeedModalProps> = ({
  coins,
  currentWeight,
  onFeed,
  onClose,
}) => {
  return (
    <div
      className="absolute inset-0 z-40 bg-amber-950/35 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full bg-amber-50 rounded-t-3xl p-4 pb-6 shadow-2xl border-t-2 border-amber-200 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-black text-amber-950 flex items-center gap-1.5">
              🍽️ 餵食選單
            </h2>
            <p className="text-xs font-bold text-amber-800/75">
              目前體重 <span className="text-amber-950">{currentWeight.toFixed(1)} kg</span>・吃越多高熱量食物會明顯變胖喔！
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white text-amber-900 shadow-sm border border-amber-200 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {FOOD_ITEMS.map((food) => {
            const canAfford = coins >= food.cost
            return (
              <button
                key={food.id}
                disabled={!canAfford}
                onClick={() => onFeed(food)}
                className={`flex items-center justify-between p-3 rounded-2xl border-2 text-left transition active:scale-[0.98] ${
                  canAfford
                    ? 'bg-white border-amber-200/90 hover:border-amber-400 shadow-sm'
                    : 'bg-amber-100/50 border-amber-200/40 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100/80 flex items-center justify-center text-2xl shrink-0">
                    {food.emoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-sm text-amber-950">{food.name}</span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${food.badgeColor}`}>
                        {food.badge}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-amber-900/65 mt-0.5">
                      {food.description}
                    </p>
                    <div className="flex items-center gap-2.5 mt-1 text-[11px] font-extrabold">
                      <span className="text-orange-600">🍖 +{food.hunger}</span>
                      <span className="text-amber-600">💛 +{food.mood}</span>
                      <span className="text-rose-600 flex items-center gap-0.5">
                        <Flame className="w-3 h-3" /> +{food.calories} 熱量
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 ml-2">
                  {food.cost === 0 ? (
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 font-black text-xs">
                      免費
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-black text-xs">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      {food.cost}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
