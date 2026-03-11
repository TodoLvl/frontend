// BottomNav.jsx
import { motion } from 'framer-motion'
import { CheckSquare, Home, ShoppingBag, User } from 'lucide-react'
import styles from './BottomNav.module.css'
import useGameStore from '../../store/useGameStore'

const NAV_ITEMS = [
  { id: 'quest',   Icon: CheckSquare, label: '할 일'  },
  { id: 'room',    Icon: Home,        label: '마이홈' },
  { id: 'shop',    Icon: ShoppingBag, label: '상점'   },
  { id: 'profile', Icon: User,        label: '프로필' },
]

const BottomNav = () => {
  const activeView = useGameStore((s) => s.ui.activeView)
  const setView    = useGameStore((s) => s.setView)

  return (
    <nav className={styles.nav}>
      {NAV_ITEMS.map(({ id, Icon, label }) => {
        const isActive = activeView === id
        return (
          <button
            key={id}
            className={`${styles.item} ${isActive ? styles.active : ''}`}
            onClick={() => setView(id)}
          >
            <motion.span
              className={styles.icon}
              animate={isActive ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.75} />
            </motion.span>
            <span className={styles.label}>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default BottomNav
