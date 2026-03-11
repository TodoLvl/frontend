// Toast.jsx
import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Toast.module.css'
import useGameStore from '../../store/useGameStore'

const icons = { success: '✦', error: '✕', info: 'ℹ' }

const Toast = () => {
  const toast = useGameStore((s) => s.ui.toast)
  const clearToast = useGameStore((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clearToast, 3000)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  return (
    <div className={styles.container}>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={`${styles.toast} ${styles[toast.type] || styles.info}`}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{    opacity: 0, y: -10, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={clearToast}
          >
            <span className={styles.icon}>{icons[toast.type] || icons.info}</span>
            <div className={styles.textWrap}>
              <span className={styles.message}>{toast.message}</span>
              {toast.sub && <span className={styles.sub}>{toast.sub}</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Toast
