// QuestBoard.jsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './QuestBoard.module.css'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import useGameStore, { getPeriodKey } from '../../store/useGameStore'

const PERIODS = [
  { id: 'daily',   label: '오늘'   },
  { id: 'weekly',  label: '이번 주' },
  { id: 'monthly', label: '이번 달' },
]

const DOW = ['일', '월', '화', '수', '목', '금', '토']

const toDateStr = (d) => d.toISOString().slice(0, 10)

const getResetLabel = (period) => {
  const now = new Date()
  if (period === 'daily') {
    const mn = new Date(now); mn.setHours(24, 0, 0, 0)
    const diff = mn - now
    const h = Math.floor(diff / 3600000)
    const m = Math.floor((diff % 3600000) / 60000)
    return h > 0 ? `${h}시간 ${m}분 남았어요` : `${m}분 남았어요`
  }
  if (period === 'weekly') {
    const days = (8 - now.getDay()) % 7 || 7
    return `${days}일 남았어요`
  }
  if (period === 'monthly') {
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    return `${Math.ceil((next - now) / 86400000)}일 남았어요`
  }
  return ''
}

// ── CalendarMini ──────────────────────────────────────────────
function CalendarMini({ completions, templates, selectedDate, onSelectDate }) {
  const today = toDateStr(new Date())
  const [vm, setVm] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })

  const dailyTemplates   = templates.filter((t) => t.period === 'daily')
  const dailyCompletions = completions.daily || {}

  const getDayStatus = (dateStr) => {
    const map  = dailyCompletions[dateStr] || {}
    const done = dailyTemplates.filter((t) => map[t.id]).length
    if (dailyTemplates.length === 0 || done === 0) return null
    return done === dailyTemplates.length ? 'full' : 'partial'
  }

  const shiftMonth = (delta) =>
    setVm((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const firstDay  = new Date(vm.year, vm.month, 1)
  const totalDays = new Date(vm.year, vm.month + 1, 0).getDate()
  const offset    = firstDay.getDay() // 0 = Sun

  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const monthLabel = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: 'long',
  }).format(new Date(vm.year, vm.month, 1))

  return (
    <div className={styles.calendar}>
      <div className={styles.calNav}>
        <button
          className={styles.calNavBtn}
          onClick={() => shiftMonth(-1)}
          aria-label="이전 달"
        >
          <ChevronLeft size={16} strokeWidth={2.5} />
        </button>
        <span className={styles.calMonthLabel}>{monthLabel}</span>
        <button
          className={styles.calNavBtn}
          onClick={() => shiftMonth(1)}
          aria-label="다음 달"
        >
          <ChevronRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div className={styles.calDow}>
        {DOW.map((d, i) => (
          <span
            key={d}
            className={[
              styles.calDowCell,
              i === 0 ? styles.calDowSun : '',
              i === 6 ? styles.calDowSat : '',
            ].filter(Boolean).join(' ')}
          >
            {d}
          </span>
        ))}
      </div>

      <div className={styles.calGrid}>
        {cells.map((day, i) => {
          if (!day) return <div key={`g${i}`} />
          const pad = (n) => String(n).padStart(2, '0')
          const d2      = `${vm.year}-${pad(vm.month + 1)}-${pad(day)}`
          const dow     = i % 7
          const isToday = d2 === today
          const isSel   = d2 === selectedDate && !isToday
          const isFut   = d2 > today
          const status  = isFut ? null : getDayStatus(d2)

          return (
            <button
              key={d2}
              className={[
                styles.calDay,
                isToday ? styles.calDayToday  : '',
                isSel   ? styles.calDaySel    : '',
                isFut   ? styles.calDayFuture : '',
                dow === 0 ? styles.calDaySun  : '',
                dow === 6 ? styles.calDaySat  : '',
              ].filter(Boolean).join(' ')}
              onClick={() => { if (!isFut) onSelectDate(d2) }}
              aria-label={`${vm.month + 1}월 ${day}일`}
            >
              <span className={styles.calDayNum}>{day}</span>
              {status && (
                <span
                  className={[
                    styles.calDot,
                    status === 'full' ? styles.calDotFull : styles.calDotPartial,
                  ].join(' ')}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── QuestBoard ────────────────────────────────────────────────
const QuestBoard = () => {
  const templates        = useGameStore((s) => s.templates)
  const completions      = useGameStore((s) => s.completions)
  const activePeriod     = useGameStore((s) => s.ui.activePeriod)
  const setActivePeriod  = useGameStore((s) => s.setActivePeriod)
  const addTemplate      = useGameStore((s) => s.addTemplate)
  const deleteTemplate   = useGameStore((s) => s.deleteTemplate)
  const updateTemplate   = useGameStore((s) => s.updateTemplate)
  const toggleCompletion = useGameStore((s) => s.toggleCompletion)

  const [editingId,    setEditingId]    = useState(null)
  const [editText,     setEditText]     = useState('')
  const [showAdd,      setShowAdd]      = useState(false)
  const [draftText,    setDraftText]    = useState('')
  const [selectedDate, setSelectedDate] = useState(() => toDateStr(new Date()))

  const today     = toDateStr(new Date())
  const isPastDay = activePeriod === 'daily' && selectedDate < today
  const isEditable = !isPastDay

  const pKey   = activePeriod === 'daily' ? selectedDate : getPeriodKey(activePeriod)
  const dayMap = completions[activePeriod]?.[pKey] || {}
  const allItems = templates.filter((t) => t.period === activePeriod)
  const pending  = allItems.filter((t) => !dayMap[t.id])
  const done     = allItems.filter((t) =>  dayMap[t.id])

  const tabBadge = (p) => {
    const k   = getPeriodKey(p)
    const map = completions[p]?.[k] || {}
    const rem = templates.filter((t) => t.period === p && !map[t.id]).length
    return rem > 0 ? rem : null
  }

  const handlePeriodChange = (p) => {
    setActivePeriod(p)
    setEditingId(null)
    if (p === 'daily') setSelectedDate(today)
  }

  const handleSelectDate = (dateStr) => {
    setSelectedDate(dateStr)
    if (activePeriod !== 'daily') setActivePeriod('daily')
    setEditingId(null)
  }

  const startEdit = (t) => { setEditingId(t.id); setEditText(t.text) }
  const commitEdit = (id, text) => {
    if (text.trim()) updateTemplate(id, { text: text.trim() })
    setEditingId(null)
  }

  const handleAdd = () => {
    if (!draftText.trim()) return
    addTemplate({ text: draftText.trim(), icon: '#94A3B8', period: activePeriod })
    setDraftText('')
    setShowAdd(false)
  }

  const pastLabel = isPastDay
    ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('ko-KR', {
        month: 'long', day: 'numeric', weekday: 'short',
      })
    : null

  const renderItem = (t, isDone) => {
    const isEditing = editingId === t.id && isEditable
    return (
      <motion.div
        key={t.id}
        layout
        className={[
          styles.item,
          isDone    ? styles.itemDone    : '',
          isEditing ? styles.itemEditing : '',
        ].filter(Boolean).join(' ')}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{
          layout:  { type: 'spring', stiffness: 400, damping: 32 },
          default: { type: 'spring', stiffness: 380, damping: 30 },
        }}
      >
        {isEditing ? (
          <input
            autoFocus
            className={styles.editInput}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={() => commitEdit(t.id, editText)}
            onKeyDown={(e) => {
              if (e.key === 'Enter')  e.currentTarget.blur()
              if (e.key === 'Escape') { setEditText(t.text); setEditingId(null) }
            }}
            maxLength={60}
          />
        ) : (
          <span
            className={[styles.itemText, isDone ? styles.itemTextDone : ''].filter(Boolean).join(' ')}
            onClick={() => isEditable && !isDone && startEdit(t)}
          >
            {t.text}
          </span>
        )}

        {isEditing && (
          <button
            className={styles.deleteBtn}
            onMouseDown={(e) => { e.preventDefault(); deleteTemplate(t.id) }}
            aria-label="삭제"
          >
            <Trash2 size={14} strokeWidth={1.75} />
          </button>
        )}

        {!isEditing && (
          <button
            className={[styles.checkBtn, isDone ? styles.checkedBtn : ''].filter(Boolean).join(' ')}
            onClick={() => isEditable && toggleCompletion(t.id)}
            disabled={!isEditable}
            aria-label={isDone ? '완료 취소' : '완료'}
          >
            {isDone && (
              <svg className={styles.checkIcon} viewBox="0 0 16 16">
                <path d="M3 8 L6.5 11.5 L13 5" />
              </svg>
            )}
          </button>
        )}
      </motion.div>
    )
  }

  return (
    <div className={styles.page}>
      {/* Calendar */}
      <CalendarMini
        completions={completions}
        templates={templates}
        selectedDate={selectedDate}
        onSelectDate={handleSelectDate}
      />

      {/* Period tabs */}
      <div className={styles.tabs}>
        {PERIODS.map((p) => {
          const badge = tabBadge(p.id)
          return (
            <button
              key={p.id}
              className={[styles.tab, activePeriod === p.id ? styles.tabActive : ''].filter(Boolean).join(' ')}
              onClick={() => handlePeriodChange(p.id)}
            >
              {p.label}
              {badge != null && <span className={styles.tabBadge}>{badge}</span>}
            </button>
          )
        })}
      </div>

      {/* Past day banner */}
      {isPastDay && pastLabel && (
        <motion.div
          className={styles.pastBanner}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span>{pastLabel} 기록</span>
          <button className={styles.pastBack} onClick={() => setSelectedDate(today)}>
            오늘로 돌아가기
          </button>
        </motion.div>
      )}

      {/* Status line */}
      {allItems.length > 0 && isEditable && (
        <p className={styles.statusLine}>
          {pending.length > 0
            ? `${pending.length}개 남음 · ${getResetLabel(activePeriod)}`
            : '모두 완료'}
        </p>
      )}

      {/* Task list */}
      <div className={styles.list}>
        <AnimatePresence mode="popLayout">
          {allItems.length === 0 ? (
            <motion.p
              key="empty"
              className={styles.empty}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              + 버튼으로 할 일을 추가하세요
            </motion.p>
          ) : (
            <>
              {pending.map((t) => renderItem(t, false))}
              {done.length > 0 && (
                <motion.div key="done-sep" layout className={styles.separator}>
                  <span>완료 {done.length}</span>
                </motion.div>
              )}
              {done.map((t) => renderItem(t, true))}
            </>
          )}
        </AnimatePresence>
      </div>

      {/* FAB */}
      <motion.button
        className={styles.fab}
        onClick={() => {
          setEditingId(null)
          setDraftText('')
          setShowAdd(true)
        }}
        whileTap={{ scale: 0.88 }}
        aria-label="할 일 추가"
      >
        <Plus size={22} strokeWidth={2} />
      </motion.button>

      {/* Add modal */}
      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="새 할 일"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowAdd(false)}>취소</Button>
            <Button onClick={handleAdd} disabled={!draftText.trim()}>추가</Button>
          </>
        }
      >
        <input
          autoFocus
          className={styles.modalInput}
          placeholder="할 일 입력"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter')  handleAdd()
            if (e.key === 'Escape') setShowAdd(false)
          }}
          maxLength={60}
        />
      </Modal>
    </div>
  )
}

export default QuestBoard
