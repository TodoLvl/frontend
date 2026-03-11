// ============================================================
//  useGameStore.js  — Zustand global store
//  Sections:  player · scheduler (templates + completions) · room · shop · ui
// ============================================================

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { calcExpGain, getLevelThreshold } from '../utils/levelSystem'
import { calcDailyPoints } from '../utils/pointCalculator'

// ── Period key helpers ────────────────────────────────────────
const todayKey = () => new Date().toISOString().slice(0, 10)

const weekKey = () => {
  const d    = new Date()
  const jan1 = new Date(d.getFullYear(), 0, 1)
  const week = Math.ceil(((d - jan1) / 86400000 + jan1.getDay() + 1) / 7)
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`
}

const monthKey = () => new Date().toISOString().slice(0, 7)

export const getPeriodKey = (period) => {
  if (period === 'daily')   return todayKey()
  if (period === 'weekly')  return weekKey()
  if (period === 'monthly') return monthKey()
  return todayKey()
}

const uid = () => Math.random().toString(36).slice(2, 9)

// ── Shop catalogue (cute edition 🐱) ─────────────────────────
export const SHOP_ITEMS = [
  { id: 'item_cat_house',   name: '고양이 집',    emoji: '🏠', price: 40,  category: 'pet'       },
  { id: 'item_cat',         name: '고양이',        emoji: '🐱', price: 30,  category: 'pet'       },
  { id: 'item_dog',         name: '강아지',        emoji: '🐶', price: 30,  category: 'pet'       },
  { id: 'item_hamster',     name: '햄스터',        emoji: '🐹', price: 25,  category: 'pet'       },
  { id: 'item_fish',        name: '물고기 어항',   emoji: '🐠', price: 35,  category: 'pet'       },
  { id: 'item_plant',       name: '귀여운 화분',   emoji: '🪴', price: 20,  category: 'deco'      },
  { id: 'item_cherry',      name: '벚꽃나무',      emoji: '🌸', price: 55,  category: 'deco'      },
  { id: 'item_rainbow',     name: '무지개',        emoji: '🌈', price: 45,  category: 'deco'      },
  { id: 'item_star',        name: '반짝이 별',     emoji: '⭐', price: 25,  category: 'deco'      },
  { id: 'item_cake',        name: '딸기 케이크',   emoji: '🍰', price: 35,  category: 'food'      },
  { id: 'item_tea',         name: '따뜻한 차',     emoji: '🍵', price: 20,  category: 'food'      },
  { id: 'item_sofa',        name: '폭신 소파',     emoji: '🛋️', price: 60,  category: 'furniture' },
  { id: 'item_desk',        name: '핑크 책상',     emoji: '🎀', price: 45,  category: 'furniture' },
  { id: 'item_lamp',        name: '무드등',        emoji: '🕯️', price: 30,  category: 'deco'      },
  { id: 'item_music',       name: '음악 플레이어', emoji: '🎵', price: 40,  category: 'tech'      },
  { id: 'item_crown',       name: '왕관',          emoji: '👑', price: 100, category: 'special'   },
]

// ── Default templates (cute daily habits) ────────────────────
const makeTemplate = (text, period, icon = '🌸', enabled = true) => ({
  id: uid(), text, icon, period, enabled,
  createdAt: new Date().toISOString(),
})

const DEFAULT_TEMPLATES = [
  // Daily
  makeTemplate('물 2리터 마시기',      'daily',   '#0891B2'),
  makeTemplate('30분 산책하기',         'daily',   '#16A34A'),
  makeTemplate('독서 20분',             'daily',   '#7C3AED'),
  makeTemplate('일기 쓰기',            'daily',   '#CA8A04', false),
  // Weekly
  makeTemplate('방 청소하기',           'weekly',  '#94A3B8'),
  makeTemplate('주간 계획 세우기',      'weekly',  '#2563EB'),
  makeTemplate('소중한 사람에게 연락',  'weekly',  '#DB2777', false),
  // Monthly
  makeTemplate('월간 목표 돌아보기',    'monthly', '#2563EB'),
  makeTemplate('새로운 취미 도전',      'monthly', '#DC2626', false),
]

const DEFAULT_ROOM_ITEMS = [
  { instanceId: uid(), itemId: 'item_cat',   x: 52, y: 55, placed: true },
  { instanceId: uid(), itemId: 'item_plant', x: 18, y: 28, placed: true },
]

// ── Store ─────────────────────────────────────────────────────
const useGameStore = create(
  persist(
    (set, get) => ({

      // ── Player ────────────────────────────────────────────────
      player: {
        name: '헌터',
        level: 1,
        exp: 0,
        totalPoints: 0,
        pointsToday: 0,
        lastActiveDate: todayKey(),
      },

      // ── Scheduler ────────────────────────────────────────────
      // templates: persistent task definitions
      templates: DEFAULT_TEMPLATES,

      // completions: { daily|weekly|monthly: { periodKey: { templateId: bool } } }
      completions: { daily: {}, weekly: {}, monthly: {} },

      // ── Room ──────────────────────────────────────────────────
      room: {
        name: '나의 방',
        theme: 'night',
        placedItems: DEFAULT_ROOM_ITEMS,
        cols: 5,
        rows: 5,
      },

      // ── Shop ──────────────────────────────────────────────────
      shop: {
        inventory: [
          'item_cat', 'item_plant', 'item_sofa', 'item_desk',
          'item_lamp', 'item_music', 'item_cake', 'item_cherry',
        ],
      },

      // ── UI ────────────────────────────────────────────────────
      ui: {
        activeView: 'quest',
        activePeriod: 'daily',   // 'daily' | 'weekly' | 'monthly'
        levelUpPending: false,
        levelUpData: null,
        toast: null,
      },

      // ── ACTIONS ──────────────────────────────────────────────

      setView: (view) =>
        set((s) => ({ ui: { ...s.ui, activeView: view } })),

      setActivePeriod: (period) =>
        set((s) => ({ ui: { ...s.ui, activePeriod: period } })),

      setPlayerName: (name) =>
        set((s) => ({ player: { ...s.player, name } })),

      // ── Template CRUD ─────────────────────────────────────────

      addTemplate: ({ text, icon, period }) => {
        const t = makeTemplate(text.trim(), period, icon)
        set((s) => ({ templates: [...s.templates, t] }))
      },

      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      updateTemplate: (id, changes) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id ? { ...t, ...changes } : t
          ),
        })),

      // Toggle ON/OFF (whether this template shows in active schedule)
      toggleTemplateEnabled: (id) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id ? { ...t, enabled: !t.enabled } : t
          ),
        })),

      // ── Completion actions ────────────────────────────────────

      toggleCompletion: (templateId) => {
        const { templates, completions, player, ui } = get()
        const template = templates.find((t) => t.id === templateId)
        if (!template) return

        const period    = template.period
        const pKey      = getPeriodKey(period)
        const current   = completions[period]?.[pKey]?.[templateId] ?? false
        const newValue  = !current

        const newCompletions = {
          ...completions,
          [period]: {
            ...completions[period],
            [pKey]: {
              ...(completions[period]?.[pKey] || {}),
              [templateId]: newValue,
            },
          },
        }

        // Points only for daily completions
        if (period !== 'daily') {
          set({ completions: newCompletions })
          return
        }

        // ── Daily points calculation ──
        const today   = todayKey()
        const freshPlayer =
          player.lastActiveDate !== today
            ? { ...player, pointsToday: 0, lastActiveDate: today }
            : player

        const enabledDailyTemplates = templates.filter(
          (t) => t.period === 'daily'
        )
        const dayCompletions = newCompletions.daily[today] || {}
        const completedCount = enabledDailyTemplates.filter(
          (t) => dayCompletions[t.id]
        ).length

        const { base, bonusStreak, bonusAll, total } = calcDailyPoints(
          completedCount,
          enabledDailyTemplates.length
        )

        const prevPoints  = freshPlayer.pointsToday
        const pointsDelta = newValue ? Math.max(0, total - prevPoints) : 0
        const expGain     = calcExpGain(pointsDelta)

        let { level, exp } = freshPlayer
        exp += expGain
        let leveledUp = false
        while (exp >= getLevelThreshold(level)) {
          exp -= getLevelThreshold(level)
          level++
          leveledUp = true
        }

        const newPlayer = {
          ...freshPlayer,
          level,
          exp,
          totalPoints: freshPlayer.totalPoints + pointsDelta,
          pointsToday: total,   // always reflects current completion count
        }

        let toastMsg = null
        if (newValue && pointsDelta > 0) {
          const bonusType =
            bonusAll && completedCount === enabledDailyTemplates.length ? 'all'
            : bonusStreak && completedCount === 3 ? 'streak'
            : null

          toastMsg = {
            id: uid(), type: 'success',
            message: `+${pointsDelta}P 획득!`,
            sub: bonusType === 'all'
              ? '완벽한 하루! +30P 보너스'
              : bonusType === 'streak'
              ? '3개 달성! +20P 보너스'
              : null,
          }
        }

        set({
          completions: newCompletions,
          player: newPlayer,
          ui: {
            ...ui,
            levelUpPending: leveledUp,
            levelUpData: leveledUp ? { level, prevLevel: level - 1 } : ui.levelUpData,
            toast: toastMsg ?? ui.toast,
          },
        })
      },

      // Reset all completions for a given period key (manual reset)
      resetPeriodCompletions: (period) => {
        const { completions } = get()
        const pKey = getPeriodKey(period)
        set({
          completions: {
            ...completions,
            [period]: {
              ...completions[period],
              [pKey]: {},
            },
          },
        })
      },

      // ── Shop ─────────────────────────────────────────────────
      buyItem: (itemId) => {
        const { player, shop, ui } = get()
        const item = SHOP_ITEMS.find((i) => i.id === itemId)
        if (!item) return
        if (shop.inventory.includes(itemId)) {
          set({ ui: { ...ui, toast: { id: uid(), type: 'error', message: '이미 보유한 아이템이에요.' } } })
          return
        }
        if (player.totalPoints < item.price) {
          set({ ui: { ...ui, toast: { id: uid(), type: 'error', message: '포인트가 부족해요.' } } })
          return
        }
        set({
          player: { ...player, totalPoints: player.totalPoints - item.price },
          shop:   { inventory: [...shop.inventory, itemId] },
          ui: { ...ui, toast: { id: uid(), type: 'success', message: `${item.name} 구매 완료!` } },
        })
      },

      // ── Room ─────────────────────────────────────────────────
      // x, y are percentages (0–100) within the floor area
      placeItem: (itemId, x, y) => {
        const { room, shop } = get()
        if (!shop.inventory.includes(itemId)) return
        const instance = { instanceId: uid(), itemId, x, y, placed: true }
        set({ room: { ...room, placedItems: [...room.placedItems, instance] } })
      },

      removeRoomItem: (instanceId) => {
        const { room } = get()
        set({
          room: {
            ...room,
            placedItems: room.placedItems.filter((i) => i.instanceId !== instanceId),
          },
        })
      },

      moveRoomItem: (instanceId, x, y) => {
        const { room } = get()
        set({
          room: {
            ...room,
            placedItems: room.placedItems.map((i) =>
              i.instanceId === instanceId ? { ...i, x, y } : i
            ),
          },
        })
      },

      setRoomTheme: (theme) =>
        set((s) => ({ room: { ...s.room, theme } })),

      // ── UI helpers ────────────────────────────────────────────
      clearToast: () =>
        set((s) => ({ ui: { ...s.ui, toast: null } })),

      clearLevelUp: () =>
        set((s) => ({ ui: { ...s.ui, levelUpPending: false, levelUpData: null } })),
    }),
    {
      name: 'todolvl-storage',
      version: 3,
      migrate: (persisted) => {
        // v1 → v2+: replace quests with templates+completions
        if (!persisted.templates) {
          persisted.templates   = DEFAULT_TEMPLATES
          persisted.completions = { daily: {}, weekly: {}, monthly: {} }
          delete persisted.quests
        }
        if (!persisted.ui?.activePeriod) {
          persisted.ui = { ...(persisted.ui || {}), activePeriod: 'daily' }
        }
        return persisted
      },
    }
  )
)

export default useGameStore
