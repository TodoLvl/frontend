// PlayerHUD.jsx
import { motion } from 'framer-motion'
import styles from './PlayerHUD.module.css'
import useGameStore, { getPeriodKey } from '../../store/useGameStore'
import { getLevelRank, getLevelProgress, getLevelThreshold } from '../../utils/levelSystem'

const PlayerHUD = () => {
  const player      = useGameStore((s) => s.player)
  const templates   = useGameStore((s) => s.templates)
  const completions = useGameStore((s) => s.completions)

  const today   = getPeriodKey('daily')
  const dailyT  = templates.filter((t) => t.period === 'daily' && t.enabled)
  const dayMap  = completions.daily?.[today] || {}
  const doneQ   = dailyT.filter((t) => dayMap[t.id]).length

  const levelData = getLevelRank(player.level)
  const progress  = getLevelProgress(player.exp, player.level)
  const threshold = getLevelThreshold(player.level)

  return (
    <div className={styles.hud}>
      <div className={styles.top}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar} style={{ color: levelData.color, borderColor: `${levelData.color}40`, background: `${levelData.color}10` }}>
            {player.name.charAt(0).toUpperCase()}
          </div>
          <span className={styles.levelBadge} style={{ color: levelData.color }}>
            Lv.{player.level}
          </span>
        </div>

        <div className={styles.info}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{player.name}</span>
            <span
              className={styles.rankChip}
              style={{ color: levelData.color, borderColor: `${levelData.color}50`, background: `${levelData.color}12` }}
            >
              {levelData.rank}
            </span>
          </div>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            {levelData.label}
          </span>
        </div>
      </div>

      {/* EXP Bar */}
      <div className={styles.expRow}>
        <span className={styles.expLabel}>EXP  {player.exp} / {threshold}</span>
        <span className={styles.expGold}>{player.totalPoints.toLocaleString()} P</span>
      </div>
      <div className={styles.expBarTrack}>
        <motion.div
          className={styles.expBarFill}
          initial={{ width: 0 }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>

    </div>
  )
}

export default PlayerHUD
