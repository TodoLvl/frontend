// ItemShop.jsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check } from 'lucide-react'
import styles from './ItemShop.module.css'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import useGameStore, { SHOP_ITEMS } from '../../store/useGameStore'

const CATEGORIES = [
  { id: 'all',       label: '전체'      },
  { id: 'pet',       label: '펟'          },
  { id: 'deco',      label: '데코'      },
  { id: 'furniture', label: '가구'      },
  { id: 'food',      label: '음식'      },
  { id: 'tech',      label: '테크'      },
  { id: 'special',   label: '스페셔' },
]

const ItemShop = () => {
  const player  = useGameStore((s) => s.player)
  const shop    = useGameStore((s) => s.shop)
  const buyItem = useGameStore((s) => s.buyItem)

  const [activeCategory, setActiveCategory] = useState('all')
  const [confirmItem,    setConfirmItem]     = useState(null)

  const filtered = activeCategory === 'all'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter((i) => i.category === activeCategory)

  const handleBuy = () => {
    if (!confirmItem) return
    buyItem(confirmItem.id)
    setConfirmItem(null)
  }

  const canAfford = confirmItem ? player.totalPoints >= confirmItem.price : false

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>상점</h1>
          <p className={styles.subtitle}>포인트로 방을 꾸며보세요</p>
        </div>
      </div>

      {/* Balance */}
      <motion.div
        className={styles.balanceCard}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <div className={styles.balanceWrap}>
          <span className={styles.balanceLabel}>보유 포인트</span>
          <motion.span
            key={player.totalPoints}
            className={styles.balanceValue}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {player.totalPoints.toLocaleString()} P
          </motion.span>
        </div>
      </motion.div>

      {/* Category tabs */}
      <div className={styles.tabs}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`${styles.tab} ${activeCategory === cat.id ? styles.active : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <motion.div layout className={styles.grid}>
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => {
            const owned = shop.inventory.includes(item.id)
            return (
              <motion.div
                key={item.id}
                layout
                className={`${styles.card} ${owned ? styles.owned : ''}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ delay: idx * 0.03, type: 'spring', stiffness: 300, damping: 22 }}
                onClick={() => !owned && setConfirmItem(item)}
              >
                <span className={styles.cardEmoji}>{item.emoji}</span>
                <span className={styles.cardName}>{item.name}</span>
                <span className={`${styles.cardPrice} ${owned ? styles.priceLocked : styles.priceGold}`}>
                  {owned ? <Check size={14} /> : `${item.price} P`}
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>

      {/* Confirm Purchase Modal */}
      <Modal
        open={!!confirmItem}
        onClose={() => setConfirmItem(null)}
        title="구매 확인"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmItem(null)}>취소</Button>
            <Button
              variant={canAfford ? 'accent' : 'secondary'}
              onClick={handleBuy}
              disabled={!canAfford}
            >
              {canAfford ? `${confirmItem?.price}P 구매` : '포인트 부족'}
            </Button>
          </>
        }
      >
        {confirmItem && (
          <div className={styles.confirmBody}>
            <span className={styles.confirmEmoji}>{confirmItem.emoji}</span>
            <span className={styles.confirmName}>{confirmItem.name}</span>
            <span className={styles.confirmPrice}>{confirmItem.price} P</span>
            {canAfford ? (
              <span className={styles.confirmBalance}>
                구매 후 잔여: {player.totalPoints - confirmItem.price}P
              </span>
            ) : (
              <span className={styles.insufficient}>
                ❌ 포인트가 {confirmItem.price - player.totalPoints}P 부족해요
              </span>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ItemShop
