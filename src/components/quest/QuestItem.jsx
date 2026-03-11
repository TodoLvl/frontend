// QuestItem.jsx
import { motion } from 'framer-motion'
import styles from './QuestItem.module.css'
import useGameStore from '../../store/useGameStore'

const QuestItem = ({ quest, index }) => {
  const completeQuest   = useGameStore((s) => s.completeQuest)
  const uncompleteQuest = useGameStore((s) => s.uncompleteQuest)
  const deleteQuest     = useGameStore((s) => s.deleteQuest)

  const toggle = () =>
    quest.completed ? uncompleteQuest(quest.id) : completeQuest(quest.id)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0,  scale: 1 }}
      exit={{    opacity: 0, x: 40, scale: 0.95 }}
      transition={{
        layout:  { type: 'spring', stiffness: 400, damping: 30 },
        default: { delay: index * 0.04, type: 'spring', stiffness: 380, damping: 28 },
      }}
      className={`${styles.item} ${quest.completed ? styles.completed : ''}`}
    >
      {/* Checkbox */}
      <button
        className={`${styles.checkBtn} ${quest.completed ? styles.checked : ''}`}
        onClick={toggle}
        aria-label={quest.completed ? '완료 취소' : '완료'}
      >
        <svg className={styles.checkIcon} viewBox="0 0 16 16">
          <path d="M3 8 L6.5 11.5 L13 5" />
        </svg>
      </button>

      {/* Text */}
      <span className={`${styles.text} ${quest.completed ? styles.strikethrough : ''}`}>
        {quest.text}
      </span>

      {/* Points badge */}
      <span className={styles.pointsBadge}>+10P</span>

      {/* Delete */}
      <button
        className={styles.deleteBtn}
        onClick={() => deleteQuest(quest.id)}
        aria-label="삭제"
      >
        ✕
      </button>
    </motion.div>
  )
}

export default QuestItem
