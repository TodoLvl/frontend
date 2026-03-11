// App.jsx
import { AnimatePresence, motion } from 'framer-motion'
import styles from './App.module.css'
import useGameStore from './store/useGameStore'

import Sidebar       from './components/layout/Sidebar'
import BottomNav     from './components/layout/BottomNav'
import PlayerHUD     from './components/player/PlayerHUD'
import QuestBoard    from './components/quest/QuestBoard'
import VirtualRoom   from './components/room/VirtualRoom'
import ItemShop      from './components/shop/ItemShop'
import Profile       from './components/profile/Profile'
import Toast         from './components/ui/Toast'
import LevelUpEffect from './components/ui/LevelUpEffect'

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 28 },
  },
  exit: {
    opacity: 0, y: -10,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
}

const VIEWS = {
  quest:   <QuestBoard />,
  room:    <VirtualRoom />,
  shop:    <ItemShop />,
  profile: <Profile />,
}

function App() {
  const activeView = useGameStore((s) => s.ui.activeView)

  return (
    <div className={styles.layout}>
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.content}>
          {/* Player HUD — always visible (except on profile page) */}
          {activeView !== 'profile' && (
            <motion.div
              style={{ marginBottom: 'var(--space-5)' }}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            >
              <PlayerHUD />
            </motion.div>
          )}

          {/* View router */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              className={styles.pageWrap}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {VIEWS[activeView] ?? <QuestBoard />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav />

      {/* Global overlays */}
      <Toast />
      <LevelUpEffect />
    </div>
  )
}

export default App
