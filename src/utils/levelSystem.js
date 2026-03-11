// ============================================================
//  levelSystem.js — Level & EXP utilities (Cute Edition)
// ============================================================

export const getLevelThreshold = (level) =>
  Math.floor(100 * Math.pow(1.25, level - 1))

export const getTotalExpForLevel = (level) => {
  let total = 0
  for (let l = 1; l < level; l++) total += getLevelThreshold(l)
  return total
}

export const calcExpGain = (points) => Math.floor(points * 1.5)

/**
 * Cute level tiers — Animal Crossing / kawaii vibes
 */
export const getLevelRank = (level) => {
  if (level < 5)  return { rank: '🌱', label: '새싹이',    color: '#7ac97e' }
  if (level < 10) return { rank: '🐣', label: '아기',        color: '#ffb347' }
  if (level < 20) return { rank: '🐹', label: '귀요미',      color: '#ff85a1' }
  if (level < 35) return { rank: '🐰', label: '복실복실',    color: '#c084fc' }
  if (level < 50) return { rank: '✨', label: '반짝반짝',    color: '#5bc8e8' }
  if (level < 75) return { rank: '🍯', label: '꿀단지',      color: '#ffb347' }
  return               { rank: '👑', label: '최강 귀요미', color: '#ff85a1' }
}

export const getLevelProgress = (exp, level) => {
  const threshold = getLevelThreshold(level)
  return Math.min(exp / threshold, 1)
}
