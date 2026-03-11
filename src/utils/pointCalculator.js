// ============================================================
//  pointCalculator.js — Daily point system
// ============================================================

const BASE_POINTS_PER_QUEST = 10
const MAX_BASE_QUESTS        = 5
const BONUS_STREAK_THRESHOLD = 3
const BONUS_STREAK_POINTS    = 20
const BONUS_ALL_POINTS       = 30

/**
 * Calculate daily point totals based on completed/total quest count.
 * @param {number} completed
 * @param {number} total
 * @returns {{ base, bonusStreak, bonusAll, total }}
 */
export const calcDailyPoints = (completed, total) => {
  const base        = Math.min(completed, MAX_BASE_QUESTS) * BASE_POINTS_PER_QUEST
  const bonusStreak = completed >= BONUS_STREAK_THRESHOLD ? BONUS_STREAK_POINTS : 0
  const bonusAll    = total > 0 && completed >= total ? BONUS_ALL_POINTS : 0

  return {
    base,
    bonusStreak,
    bonusAll,
    total: base + bonusStreak + bonusAll,
  }
}

export {
  BASE_POINTS_PER_QUEST,
  MAX_BASE_QUESTS,
  BONUS_STREAK_THRESHOLD,
  BONUS_STREAK_POINTS,
  BONUS_ALL_POINTS,
}
