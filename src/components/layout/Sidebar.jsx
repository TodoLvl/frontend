// Sidebar.jsx
import { CheckSquare, Home, ShoppingBag, User, Layers } from 'lucide-react'
import styles from './Sidebar.module.css'
import useGameStore, { getPeriodKey } from '../../store/useGameStore'

const NAV_ITEMS = [
  { id: 'quest',   Icon: CheckSquare, label: '할 일'  },
  { id: 'room',    Icon: Home,        label: '마이홈' },
  { id: 'shop',    Icon: ShoppingBag, label: '상점'   },
  { id: 'profile', Icon: User,        label: '프로필' },
]

const Sidebar = () => {
  const activeView  = useGameStore((s) => s.ui.activeView)
  const setView     = useGameStore((s) => s.setView)
  const player      = useGameStore((s) => s.player)
  const templates   = useGameStore((s) => s.templates)
  const completions = useGameStore((s) => s.completions)

  const today      = getPeriodKey('daily')
  const dailyT     = templates.filter((t) => t.period === 'daily' && t.enabled)
  const dayMap     = completions.daily?.[today] || {}
  const doneToday  = dailyT.filter((t) => dayMap[t.id]).length

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <Layers size={16} strokeWidth={2} />
        </div>
        <span className={styles.logoText}>TodoLvl</span>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ id, Icon, label }) => (
          <button
            key={id}
            className={`${styles.navItem} ${activeView === id ? styles.active : ''}`}
            onClick={() => setView(id)}
          >
            <span className={styles.navIcon}>
              <Icon size={16} strokeWidth={activeView === id ? 2.5 : 1.75} />
            </span>
            <span className={styles.navLabel}>{label}</span>
            {id === 'quest' && dailyT.length > 0 && (
              <span className={styles.navBadge}>
                {doneToday}/{dailyT.length}
              </span>
            )}
            {id === 'shop' && (
              <span className={styles.navBadge}>{player.totalPoints}P</span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        TodoLvl · 오늘도 하나씩 쌓아가요
      </div>
    </aside>
  )
}

export default Sidebar
