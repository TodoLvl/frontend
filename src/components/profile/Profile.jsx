// Profile.jsx — Player profile/settings view
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil } from 'lucide-react'
import useGameStore from '../../store/useGameStore'
import { getLevelRank, getLevelThreshold, getLevelProgress } from '../../utils/levelSystem'
import Button from '../ui/Button'

const sectionStyle = {
  background: 'var(--color-bg-elevated)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-xl)',
  padding: 'var(--space-5)',
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-4)',
}

const Profile = () => {
  const player        = useGameStore((s) => s.player)
  const templates     = useGameStore((s) => s.templates)
  const completions   = useGameStore((s) => s.completions)
  const setPlayerName = useGameStore((s) => s.setPlayerName)

  const [editing, setEditing]     = useState(false)
  const [nameDraft, setNameDraft] = useState(player.name)

  const levelData = getLevelRank(player.level)
  const threshold = getLevelThreshold(player.level)
  const progress  = getLevelProgress(player.exp, player.level)

  // Count total completions across all periods
  const totalCompleted = Object.values(completions).reduce((sum, periodObj) => {
    return sum + Object.values(periodObj).reduce((s2, dayMap) => {
      return s2 + Object.values(dayMap).filter(Boolean).length
    }, 0)
  }, 0)

  const saveName = () => {
    if (nameDraft.trim()) setPlayerName(nameDraft.trim())
    setEditing(false)
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-5)', paddingBottom:'var(--space-8)' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize:'var(--text-2xl)',fontWeight:'var(--weight-bold)',letterSpacing:'-0.02em' }}>
          프로필
        </h1>
        <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-secondary)', marginTop:'var(--space-1)' }}>
          나의 프로필
        </p>
      </div>

      {/* Hero card */}
      <motion.div
        style={{
          ...sectionStyle,
          alignItems: 'center',
          gap: 'var(--space-4)',
          background: 'var(--color-bg-elevated)',
          borderColor: 'var(--color-border-strong)',
          position: 'relative',
          overflow: 'hidden',
        }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type:'spring', stiffness:280, damping:22 }}
      >
        {/* Glow bg */}
        <div style={{
          position:'absolute', top:'-60px', right:'-60px',
          width:'200px', height:'200px',
          background:`radial-gradient(circle, ${levelData.color}20 0%, transparent 70%)`,
          pointerEvents:'none',
        }} />

        <div style={{
          width:'72px', height:'72px',
          borderRadius:'var(--radius-xl)',
          background: `${levelData.color}18`,
          border:`2px solid ${levelData.color}`,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'28px', fontWeight:'var(--weight-bold)',
          color: levelData.color,
          letterSpacing: '-0.02em',
        }}>
          {player.name.charAt(0).toUpperCase()}
        </div>

        {/* Name + rank */}
        <div style={{ textAlign:'center' }}>
          {editing ? (
            <div style={{ display:'flex', gap:'var(--space-2)', alignItems:'center' }}>
              <input
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => { if(e.key==='Enter') saveName(); if(e.key==='Escape') setEditing(false) }}
                style={{
                  background:'var(--color-bg-surface)',
                  border:'1px solid var(--color-primary)',
                  borderRadius:'var(--radius-md)',
                  color:'var(--color-text-primary)',
                  padding:'var(--space-2) var(--space-3)',
                  fontSize:'var(--text-lg)',
                  fontFamily:'inherit',
                  outline:'none',
                  textAlign:'center',
                  maxWidth:'160px',
                }}
                maxLength={20}
              />
              <Button size="sm" onClick={saveName}>저장</Button>
            </div>
          ) : (
            <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', justifyContent:'center' }}>
              <span style={{ fontSize:'var(--text-xl)', fontWeight:'var(--weight-bold)' }}>
                {player.name}
              </span>
              <button
                onClick={() => { setEditing(true); setNameDraft(player.name) }}
                style={{
                  background:'none', border:'none', cursor:'pointer',
                  color:'var(--color-text-tertiary)', display:'flex', alignItems:'center',
                  padding:'2px 4px',
                }}
              >
                <Pencil size={13} strokeWidth={1.75} />
              </button>
            </div>
          )}

          <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', justifyContent:'center', marginTop:'var(--space-1)' }}>
            <span style={{
              fontFamily:'var(--font-mono)',
              fontSize:'var(--text-xl)',
              fontWeight:'var(--weight-bold)',
              color: levelData.color,
            }}>
              Lv.{player.level}
            </span>
            <span style={{
              fontSize:'var(--text-xs)', fontWeight:'var(--weight-bold)',
              fontFamily:'var(--font-mono)', padding:'2px 10px',
              borderRadius:'var(--radius-full)',
              border:`1px solid ${levelData.color}50`,
              color: levelData.color,
              background: `${levelData.color}18`,
            }}>
              {levelData.rank} · {levelData.label}
            </span>
          </div>
        </div>

        {/* EXP */}
        <div style={{ width:'100%' }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'var(--space-2)', fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>
            <span>EXP</span>
            <span>{player.exp} / {threshold}</span>
          </div>
          <div style={{ width:'100%', height:'8px', background:'var(--color-bg-surface)', borderRadius:'var(--radius-full)', overflow:'hidden' }}>
            <motion.div
              style={{
                height:'100%', borderRadius:'var(--radius-full)',
                background: 'var(--color-accent)',
                boxShadow:`0 0 10px ${levelData.color}66`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration:0.9, ease:'easeOut' }}
            />
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div style={sectionStyle}>
        <span style={{ fontSize:'var(--text-xs)', fontWeight:'var(--weight-semibold)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.08em' }}>
          통계
        </span>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'var(--space-3)' }}>
          {[
            { label:'완료한 할 일',  value:`${totalCompleted}개`,    color:'var(--color-accent)'  },
            { label:'레벨',           value:`Lv.${player.level}`,     color:levelData.color        },
            { label:'오늘 포인트',   value:`${player.pointsToday} P`, color:'var(--color-success)' },
            { label:'전체 포인트',   value:`${player.totalPoints} P`, color:'var(--color-gold)'    },
          ].map((stat) => (
            <div key={stat.label} style={{
              background:'var(--color-bg-surface)',
              border:'1px solid var(--color-border)',
              borderRadius:'var(--radius-lg)',
              padding:'var(--space-4)',
              display:'flex', flexDirection:'column', gap:'var(--space-2)',
            }}>
              <span style={{ fontSize:'var(--text-lg)', fontWeight:'var(--weight-bold)', fontFamily:'var(--font-mono)', color:stat.color }}>
                {stat.value}
              </span>
              <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)' }}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Point guide */}
      <div style={sectionStyle}>
        <span style={{ fontSize:'var(--text-xs)', fontWeight:'var(--weight-semibold)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.08em' }}>
          포인트 가이드
        </span>
        {[
          { label:'퀘스트 1개 완료',    reward:'+10P',  desc:'최대 5개까지 기본 지급' },
          { label:'하루 3개 이상 완료',  reward:'+20P',  desc:'지속 보너스' },
          { label:'하루 100% 달성',     reward:'+30P',  desc:'완벽한 하루 보너스' },
        ].map((g) => (
          <div key={g.label} style={{
            display:'flex', alignItems:'center', justifyContent:'space-between', gap:'var(--space-3)',
          }}>
            <div>
              <div style={{ fontSize:'var(--text-sm)', fontWeight:'var(--weight-medium)', color:'var(--color-text-primary)' }}>{g.label}</div>
              <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)' }}>{g.desc}</div>
            </div>
            <span style={{
              fontSize:'var(--text-sm)', fontWeight:'var(--weight-bold)', fontFamily:'var(--font-mono)',
              color:'var(--color-gold)',
              background:'var(--color-gold-dim)', border:'1px solid rgba(245,158,11,0.3)',
              padding:'2px 10px', borderRadius:'var(--radius-full)',
              whiteSpace:'nowrap',
            }}>{g.reward}</span>
          </div>
        ))}
        <div style={{ paddingTop:'var(--space-3)', borderTop:'1px solid var(--color-border)', fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', textAlign:'right' }}>
          하루 최대 <span style={{ color:'var(--color-gold)', fontWeight:'var(--weight-bold)' }}>100P</span>
        </div>
      </div>

      {/* App info */}
      <div style={{ textAlign:'center', fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>
        TodoLvl v1.0.0 · 오늘도 하나씩 쌓아가요
      </div>
    </div>
  )
}

export default Profile
