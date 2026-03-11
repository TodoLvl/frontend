// LevelUpEffect.jsx
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './LevelUpEffect.module.css'
import { getLevelRank } from '../../utils/levelSystem'
import useGameStore from '../../store/useGameStore'

const randomParticles = () =>
  Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 0.8,
    dur: 1.2 + Math.random() * 1.2,
    size: 4 + Math.random() * 8,
    color: ['#ff85a1', '#ffc8d8', '#ffb347', '#a8d8f0', '#c8f0a8'][Math.floor(Math.random() * 5)],
  }))

const LevelUpEffect = () => {
  const levelUpPending = useGameStore((s) => s.ui.levelUpPending)
  const levelUpData    = useGameStore((s) => s.ui.levelUpData)
  const clearLevelUp   = useGameStore((s) => s.clearLevelUp)
  const [particles]    = useState(randomParticles)

  useEffect(() => {
    if (levelUpPending) {
      const t = setTimeout(clearLevelUp, 8000)
      return () => clearTimeout(t)
    }
  }, [levelUpPending, clearLevelUp])

  const rank = levelUpData ? getLevelRank(levelUpData.level) : null

  return (
    <AnimatePresence>
      {levelUpPending && levelUpData && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={clearLevelUp}
        >
          {/* Particles */}
          <div className={styles.particles}>
            {particles.map((p) => (
              <motion.div
                key={p.id}
                className={styles.particle}
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: p.size, height: p.size,
                  background: p.color,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale:   [0, 1.5, 1, 0],
                  y: [`0%`, `-${30 + Math.random() * 40}vh`],
                }}
                transition={{ delay: p.delay, duration: p.dur, ease: 'easeOut' }}
              />
            ))}
          </div>

          <motion.div
            className={styles.content}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
          >
            <motion.span
              className={styles.systemTag}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              레벨 업!
            </motion.span>

            <motion.div
              className={styles.levelText}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.4 }}
            >
              Lv.{levelUpData.level}
            </motion.div>

            <motion.div
              className={styles.levelLabel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              축하해요!
            </motion.div>

            {rank && (
              <motion.div
                className={styles.rankWrap}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, type: 'spring' }}
              >
                <div
                  className={styles.rankBadge}
                  style={{ borderColor: rank.color, color: rank.color,
                           background: `${rank.color}18`,
                           boxShadow: `0 0 20px ${rank.color}66` }}
                >
                  {rank.rank}
                </div>
                <span className={styles.rankName} style={{ color: rank.color }}>
                  {rank.label}
                </span>
              </motion.div>
            )}

            <motion.span
              className={styles.tapHint}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              탭하여 닫기
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LevelUpEffect
