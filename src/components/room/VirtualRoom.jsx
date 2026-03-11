
// VirtualRoom.jsx — Cyworld-style isometric 3D room
// Fixed isometric camera · walkable character · click-to-place furniture
import { Suspense, useRef, useState, useEffect, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrthographicCamera, Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'
import { motion, AnimatePresence } from 'framer-motion'
import { Pencil, Check, Trash2 } from 'lucide-react'
import styles from './VirtualRoom.module.css'
import useGameStore, { SHOP_ITEMS } from '../../store/useGameStore'

// ─── Palette ────────────────────────────────────────────────────────────────
const P = {
  wood: '#C07A4A', woodD: '#8B5530', woodL: '#E0A870',
  cream: '#F5EDD6', white: '#FAFAF8',
  green: '#5AAF50', greenD: '#3D8035', leaf: '#7DCB60',
  soil: '#7B5533', gold: '#F5C430',
  blue: '#5BA4CF', blueL: '#A8D4EE', blueD: '#3D7EA6',
  pink: '#F09AAE', pinkD: '#D0607A',
  orange: '#E8844A', teal: '#4ABCAE', tealD: '#338A7E',
  grey: '#B0A898', greyL: '#D8CFC4',
  wall: '#EDE0C8', wallD: '#D8C8A8', wallT: '#C8B490',
  floor: '#C89A70', floorD: '#A87A50', floorL: '#E0BA90',
  skin: '#F5C896', skinD: '#D9A070',
  hair: '#6B3C22',
  shirt: '#5BA4CF', pant: '#4A6A9A',
  shoe: '#3A2A1A',
}

// ─── Tiny mesh helpers ───────────────────────────────────────────────────────
const Lam = ({ color, ...rest }) =>
  <meshLambertMaterial color={color} {...rest} />

function Box({ p, s, c, rot, children }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={s} />
      <Lam color={c} />
      {children}
    </mesh>
  )
}
function Cyl({ p, r, h, c, sides = 12, rot }) {
  return (
    <mesh position={p} rotation={rot} castShadow>
      <cylinderGeometry args={[r, r, h, sides]} />
      <Lam color={c} />
    </mesh>
  )
}
function Sphere({ p, r, c, sides = 12 }) {
  return (
    <mesh position={p} castShadow>
      <sphereGeometry args={[r, sides, sides]} />
      <Lam color={c} />
    </mesh>
  )
}

// ─── Character ──────────────────────────────────────────────────────────────
function Character({ target }) {
  const groupRef   = useRef()
  const legLRef    = useRef()
  const legRRef    = useRef()
  const armLRef    = useRef()
  const armRRef    = useRef()
  const current    = useRef(new THREE.Vector3(0, 0, 0))
  const tgt        = useRef(new THREE.Vector3(...target))
  const moving     = useRef(false)
  const walkT      = useRef(0)

  useEffect(() => {
    tgt.current.set(...target)
  }, [target])

  useFrame((_, dt) => {
    const g = groupRef.current
    if (!g) return

    const dir = tgt.current.clone().sub(current.current)
    const dist = dir.length()

    if (dist > 0.05) {
      moving.current = true
      dir.normalize()
      const speed = Math.min(dist, 2.2 * dt)
      current.current.addScaledVector(dir, speed)
      g.position.copy(current.current)

      // Face direction
      const angle = Math.atan2(dir.x, dir.z)
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, angle, 0.18)
    } else {
      current.current.copy(tgt.current)
      g.position.copy(current.current)
      moving.current = false
    }

    // Walk animation
    if (moving.current) {
      walkT.current += dt * 6
      const swing = Math.sin(walkT.current) * 0.4
      if (legLRef.current)  legLRef.current.rotation.x  =  swing
      if (legRRef.current)  legRRef.current.rotation.x  = -swing
      if (armLRef.current)  armLRef.current.rotation.x  = -swing * 0.6
      if (armRRef.current)  armRRef.current.rotation.x  =  swing * 0.6
    } else {
      walkT.current = 0
      for (const r of [legLRef, legRRef, armLRef, armRRef]) {
        if (r.current) r.current.rotation.x = THREE.MathUtils.lerp(r.current.rotation.x, 0, 0.2)
      }
    }
  })

  const HEAD_Y  = 1.32
  const BODY_Y  = 0.88
  const LEG_Y   = 0.45
  const ARM_Y   = 0.98

  return (
    <group ref={groupRef} position={[0, 0.02, 0]}>
      {/* Shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[0.18, 16]} />
        <meshLambertMaterial color="#000" transparent opacity={0.12} />
      </mesh>

      {/* Head */}
      <mesh position={[0, HEAD_Y, 0]} castShadow>
        <boxGeometry args={[0.26, 0.26, 0.26]} />
        <Lam color={P.skin} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, HEAD_Y + 0.1, 0]} castShadow>
        <boxGeometry args={[0.27, 0.1, 0.28]} />
        <Lam color={P.hair} />
      </mesh>
      {/* Eyes */}
      <Box p={[-0.07, HEAD_Y + 0.02, 0.13]} s={[0.05, 0.04, 0.02]} c="#222" />
      <Box p={[ 0.07, HEAD_Y + 0.02, 0.13]} s={[0.05, 0.04, 0.02]} c="#222" />
      {/* Mouth */}
      <Box p={[0, HEAD_Y - 0.06, 0.13]} s={[0.07, 0.025, 0.02]} c={P.pinkD} />

      {/* Body */}
      <mesh position={[0, BODY_Y, 0]} castShadow>
        <boxGeometry args={[0.3, 0.36, 0.22]} />
        <Lam color={P.shirt} />
      </mesh>

      {/* Left leg */}
      <group ref={legLRef} position={[-0.075, LEG_Y + 0.19, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <boxGeometry args={[0.13, 0.38, 0.16]} />
          <Lam color={P.pant} />
        </mesh>
        {/* Shoe L */}
        <mesh position={[0, -0.41, 0.04]} castShadow>
          <boxGeometry args={[0.13, 0.08, 0.2]} />
          <Lam color={P.shoe} />
        </mesh>
      </group>

      {/* Right leg */}
      <group ref={legRRef} position={[0.075, LEG_Y + 0.19, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <boxGeometry args={[0.13, 0.38, 0.16]} />
          <Lam color={P.pant} />
        </mesh>
        {/* Shoe R */}
        <mesh position={[0, -0.41, 0.04]} castShadow>
          <boxGeometry args={[0.13, 0.08, 0.2]} />
          <Lam color={P.shoe} />
        </mesh>
      </group>

      {/* Left arm */}
      <group ref={armLRef} position={[-0.2, ARM_Y, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.11, 0.28, 0.13]} />
          <Lam color={P.shirt} />
        </mesh>
        {/* Hand L */}
        <Sphere p={[0, -0.3, 0]} r={0.065} c={P.skin} sides={8} />
      </group>

      {/* Right arm */}
      <group ref={armRRef} position={[0.2, ARM_Y, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.11, 0.28, 0.13]} />
          <Lam color={P.shirt} />
        </mesh>
        {/* Hand R */}
        <Sphere p={[0, -0.3, 0]} r={0.065} c={P.skin} sides={8} />
      </group>
    </group>
  )
}

// ─── Furniture pieces ────────────────────────────────────────────────────────
function Furniture_WoodTable({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.32,0]} castShadow receiveShadow>
      <boxGeometry args={[0.7,0.06,0.5]} /><Lam color={P.wood} />
    </mesh>
    {[[-0.3,0,-0.2],[0.3,0,-0.2],[-0.3,0,0.2],[0.3,0,0.2]].map(([x,,z],i)=>(
      <Cyl key={i} p={[x,0.15,z]} r={0.03} h={0.3} c={P.woodD} />
    ))}
  </group>
}

function Furniture_Chair({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.28,0]} castShadow><boxGeometry args={[0.38,0.05,0.38]}/><Lam color={P.wood}/></mesh>
    <Box p={[0,0.48,-0.17]} s={[0.38,0.34,0.05]} c={P.wood} />
    <Box p={[0,0.4,-0.17]}  s={[0.3,0.05,0.04]}  c={P.woodD} />
    {[[-0.16,0,-0.16],[0.16,0,-0.16],[-0.16,0,0.16],[0.16,0,0.16]].map(([x,,z],i)=>(
      <Cyl key={i} p={[x,0.13,z]} r={0.025} h={0.26} c={P.woodD} />
    ))}
  </group>
}

function Furniture_Sofa({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.14,0]} castShadow receiveShadow>
      <boxGeometry args={[1.0,0.26,0.5]}/><Lam color={P.teal}/>
    </mesh>
    <mesh position={[0,0.36,-0.2]} castShadow>
      <boxGeometry args={[1.0,0.3,0.14]}/><Lam color={P.teal}/>
    </mesh>
    <mesh position={[-0.47,0.3,0]} castShadow><boxGeometry args={[0.12,0.14,0.5]}/><Lam color={P.tealD}/></mesh>
    <mesh position={[ 0.47,0.3,0]} castShadow><boxGeometry args={[0.12,0.14,0.5]}/><Lam color={P.tealD}/></mesh>
    {[-0.25,0.25].map((x,i)=>(
      <mesh key={i} position={[x,0.3,0.04]} castShadow>
        <boxGeometry args={[0.36,0.1,0.4]}/><Lam color={P.blueL}/>
      </mesh>
    ))}
  </group>
}

function Furniture_Plant({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.11,0]} r={0.08} h={0.2} c={P.orange} sides={16}/>
    <Cyl p={[0,0.225,0]} r={0.076} h={0.035} c={P.soil} sides={16}/>
    {[[0,0.1,0],[-0.04,0.07,0],[0.04,0.07,0]].map(([x,y,z],i)=>(
      <Cyl key={i} p={[x,0.27+y,z]} r={0.01} h={0.14+y} c={P.greenD}/>
    ))}
    {[[0,0.43,0,0],[-0.06,0.37,0.04,0.4],[0.06,0.37,-0.04,-0.4]].map(([x,y,z,r],i)=>(
      <Sphere key={i} p={[x,y,z]} r={0.08} c={i%2===0?P.green:P.leaf} sides={8}/>
    ))}
  </group>
}

function Furniture_Cherry({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.3,0]} r={0.055} h={0.6} c={P.woodD}/>
    {[[0,0.82,0,0.27],[-0.18,0.68,0,0.19],[0.18,0.68,0,0.19],[0,0.65,0.14,0.17],[0,0.65,-0.14,0.17]].map(([x,y,z,r],i)=>(
      <Sphere key={i} p={[x,y,z]} r={r} c={i%2===0?P.pink:P.pinkD} sides={10}/>
    ))}
  </group>
}

function Furniture_Rainbow({ pos }) {
  const arcs = [
    {r:0.46,c:'#FF6B6B'},{r:0.38,c:'#FFB347'},{r:0.31,c:'#FFE066'},
    {r:0.24,c:'#6BCB77'},{r:0.17,c:'#4DABF7'},
  ]
  return <group position={pos} rotation={[0,0,0]}>
    {arcs.map(({r,c},i)=>(
      <mesh key={i}><torusGeometry args={[r,0.035,7,28,Math.PI]}/><Lam color={c}/></mesh>
    ))}
  </group>
}

function Furniture_Star({ pos }) {
  return <group position={pos}>
    {[0,1,2,3,4].map(i=>{
      const a=(i*Math.PI*2)/5-Math.PI/2
      return <mesh key={i} position={[Math.cos(a)*0.18,Math.sin(a)*0.18,0]} castShadow>
        <boxGeometry args={[0.07,0.07,0.05]}/><Lam color={P.gold}/>
      </mesh>
    })}
    <Cyl p={[0,0,0]} r={0.075} h={0.05} c={P.gold} sides={6}/>
  </group>
}

function Furniture_Cake({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.05,0]} r={0.15} h={0.1} c={P.cream} sides={20}/>
    <Cyl p={[0,0.12,0]} r={0.15} h={0.02} c={P.white} sides={20}/>
    <Cyl p={[0,0.175,0]} r={0.13} h={0.09} c={P.cream} sides={20}/>
    {[0,1,2,3].map(i=>{
      const a=(i*Math.PI*2)/4
      return <Sphere key={i} p={[Math.cos(a)*0.07,0.245,Math.sin(a)*0.07]} r={0.035} c="#E83030" sides={8}/>
    })}
    <Sphere p={[0,0.245,0]} r={0.035} c="#E83030" sides={8}/>
  </group>
}

function Furniture_Tea({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.015,0]} r={0.09} h={0.025} c={P.white} sides={18}/>
    <mesh position={[0,0.075,0]} castShadow>
      <cylinderGeometry args={[0.05,0.04,0.09,14]}/><Lam color={P.blueL}/>
    </mesh>
    <mesh position={[0.065,0.075,0]}>
      <torusGeometry args={[0.028,0.009,5,10,Math.PI]}/><Lam color={P.blue}/>
    </mesh>
    <Cyl p={[0,0.123,0]} r={0.044} h={0.008} c={P.orange} sides={14}/>
  </group>
}

function Furniture_Candle({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.1,0]} r={0.04} h={0.2} c={P.cream} sides={14}/>
    <Cyl p={[0,0.215,0]} r={0.004} h={0.028} c="#333" sides={6}/>
    <mesh position={[0,0.25,0]}>
      <sphereGeometry args={[0.022,8,8]}/>
      <meshLambertMaterial color="#FFD060" emissive="#FF8800" emissiveIntensity={0.9}/>
    </mesh>
    <pointLight position={[0,0.28,0]} intensity={0.6} color="#FFD080" distance={2}/>
  </group>
}

function Furniture_Cat({ pos }) {
  return <group position={pos}>
    <Sphere p={[0,0.17,0]} r={0.13} c="#F5C88A" sides={12}/>
    <Sphere p={[0,0.36,0]} r={0.115} c="#F5C88A" sides={12}/>
    {[-0.065,0.065].map((x,i)=>(
      <mesh key={i} position={[x,0.475,0]} rotation={[0,0,i===0?-0.4:0.4]}>
        <coneGeometry args={[0.037,0.075,4]}/><Lam color="#F5C88A"/>
      </mesh>
    ))}
    {[-0.042,0.042].map((x,i)=>(
      <Sphere key={i} p={[x,0.38,0.1]} r={0.016} c="#222" sides={8}/>
    ))}
    <Sphere p={[0,0.35,0.112]} r={0.011} c={P.pinkD} sides={8}/>
    <Cyl p={[0.1,0.11,-0.04]} r={0.022} h={0.22} c="#E8A870" rot={[0.3,0,0.8]}/>
  </group>
}

function Furniture_Dog({ pos }) {
  return <group position={pos}>
    <Sphere p={[0,0.15,0]} r={0.14} c="#D4A060" sides={12}/>
    <Sphere p={[0,0.36,0.05]} r={0.125} c="#D4A060" sides={12}/>
    <Sphere p={[0,0.33,0.17]} r={0.05} c="#C49050" sides={10}/>
    {[-0.09,0.09].map((x,i)=>(
      <Sphere key={i} p={[x,0.42,0]} r={0.055} c="#B07840" sides={10}/>
    ))}
    {[-0.048,0.048].map((x,i)=>(
      <Sphere key={i} p={[x,0.39,0.2]} r={0.018} c="#222" sides={8}/>
    ))}
    <Sphere p={[0,0.354,0.225]} r={0.02} c="#222" sides={8}/>
  </group>
}

function Furniture_Hamster({ pos }) {
  return <group position={pos}>
    <Sphere p={[0,0.11,0]} r={0.12} c="#E8C090" sides={12}/>
    <Sphere p={[0,0.28,0.04]} r={0.105} c="#E8C090" sides={12}/>
    {[-0.085,0.085].map((x,i)=>(
      <Sphere key={i} p={[x,0.265,0.09]} r={0.048} c="#F0D4A8" sides={8}/>
    ))}
    {[-0.042,0.042].map((x,i)=>(
      <Sphere key={i} p={[x,0.305,0.165]} r={0.016} c="#222" sides={8}/>
    ))}
    {[-0.065,0.065].map((x,i)=>(
      <Sphere key={i} p={[x,0.385,0.02]} r={0.036} c="#E8A080" sides={8}/>
    ))}
  </group>
}

function Furniture_Fish({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.17,0]}>
      <boxGeometry args={[0.4,0.3,0.28]}/><Lam color={P.blueL} transparent opacity={0.35}/>
    </mesh>
    <mesh position={[0,0.14,0]}>
      <boxGeometry args={[0.37,0.23,0.25]}/><Lam color="#88D4F8" transparent opacity={0.5}/>
    </mesh>
    <Box p={[0,0.024,0]} s={[0.37,0.04,0.25]} c="#B8A070"/>
    {[[-0.1,0.14,0],[0.08,0.17,0.04]].map(([x,y,z],i)=>(
      <group key={i} position={[x,y,z]} rotation={[0,i*0.8,0]}>
        <Sphere p={[0,0,0]} r={0.032} c={i===0?P.orange:P.gold} sides={8}/>
        <mesh position={[-0.042,0,0]} rotation={[0,0,0.3]}>
          <coneGeometry args={[0.022,0.055,5]}/><Lam color={i===0?P.orange:P.gold}/>
        </mesh>
      </group>
    ))}
  </group>
}

function Furniture_CatHouse({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.09,0]} castShadow receiveShadow>
      <boxGeometry args={[0.5,0.18,0.44]}/><Lam color={P.wood}/>
    </mesh>
    <Box p={[0,0.26,0]} s={[0.44,0.22,0.38]} c={P.woodL}/>
    <mesh position={[0,0.42,0]} rotation={[0,Math.PI/4,0]} castShadow>
      <coneGeometry args={[0.33,0.19,4]}/><Lam color={P.orange}/>
    </mesh>
    <Cyl p={[0,0.24,0.21]} r={0.075} h={0.14} c={P.woodD} sides={14}/>
  </group>
}

function Furniture_Desk({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.34,0]} castShadow receiveShadow>
      <boxGeometry args={[0.8,0.065,0.48]}/><Lam color={P.pink}/>
    </mesh>
    {[[-0.35,0,-0.2],[0.35,0,-0.2],[-0.35,0,0.2],[0.35,0,0.2]].map(([x,,z],i)=>(
      <Box key={i} p={[x,0.17,z]} s={[0.06,0.34,0.06]} c={P.pinkD}/>
    ))}
    <Box p={[0,0.52,-0.14]} s={[0.3,0.2,0.03]} c="#E0D0F0"/>
    <Box p={[0,0.43,-0.135]} s={[0.056,0.055,0.055]} c="#C0B0E0"/>
    <Sphere p={[0.24,0.39,0]} r={0.045} c={P.pink} sides={8}/>
  </group>
}

function Furniture_Music({ pos }) {
  return <group position={pos}>
    <mesh position={[0,0.11,0]} castShadow>
      <boxGeometry args={[0.26,0.2,0.13]}/><Lam color="#444"/>
    </mesh>
    <Box p={[-0.055,0.11,0.071]} s={[0.11,0.12,0.01]} c="#333"/>
    <Cyl p={[-0.055,0.11,0.079]} r={0.042} h={0.01} c="#555" sides={12}/>
    <Box p={[0.065,0.115,0.071]} s={[0.09,0.065,0.01]} c={P.blueL}/>
    <Billboard position={[0.02,0.26,0]}>
      <Text fontSize={0.095} color={P.teal} anchorX="center" anchorY="middle">♪</Text>
    </Billboard>
  </group>
}

function Furniture_Crown({ pos }) {
  return <group position={pos}>
    <Cyl p={[0,0.04,0]} r={0.12} h={0.055} c={P.gold} sides={18}/>
    {[0,1,2,3,4].map(i=>{
      const a=(i*Math.PI*2)/5
      return <mesh key={i} position={[Math.cos(a)*0.095,0.1,Math.sin(a)*0.095]}>
        <coneGeometry args={[0.032,0.095,4]}/><Lam color={P.gold}/>
      </mesh>
    })}
    {[0,1,2].map(i=>{
      const a=(i*Math.PI*2)/3
      return <Sphere key={i} p={[Math.cos(a)*0.085,0.056,Math.sin(a)*0.085]} r={0.022} c={['#FF4466','#44AAFF','#44EE88'][i]} sides={8}/>
    })}
  </group>
}

// ─── Item registry ────────────────────────────────────────────────────────────
const FURNITURE = {
  item_cat_house: Furniture_CatHouse,
  item_cat:       Furniture_Cat,
  item_dog:       Furniture_Dog,
  item_hamster:   Furniture_Hamster,
  item_fish:      Furniture_Fish,
  item_plant:     Furniture_Plant,
  item_cherry:    Furniture_Cherry,
  item_rainbow:   Furniture_Rainbow,
  item_star:      Furniture_Star,
  item_cake:      Furniture_Cake,
  item_tea:       Furniture_Tea,
  item_sofa:      Furniture_Sofa,
  item_desk:      Furniture_Desk,
  item_lamp:      Furniture_Candle,
  item_music:     Furniture_Music,
  item_crown:     Furniture_Crown,
}

// ─── Scene background (Cyworld sky + platform + floating decos) ──────────────
const BG_DECO = [
  { p: [-4.2, 3.6, -4.0], s: 0.09, t: 0 }, { p: [ 3.8, 4.0, -4.2], s: 0.07, t: 1 },
  { p: [-3.0, 5.0, -2.4], s: 0.11, t: 2 }, { p: [ 4.2, 5.2, -2.0], s: 0.08, t: 0 },
  { p: [-2.2, 5.5, -4.5], s: 0.06, t: 1 }, { p: [ 2.4, 6.0, -4.0], s: 0.10, t: 2 },
  { p: [-4.8, 3.0, -2.0], s: 0.07, t: 0 }, { p: [ 4.6, 3.4, -3.0], s: 0.09, t: 1 },
  { p: [-1.6, 4.8, -5.2], s: 0.08, t: 2 }, { p: [ 1.6, 6.4, -3.4], s: 0.06, t: 0 },
  { p: [ 3.4, 5.6, -2.4], s: 0.11, t: 1 }, { p: [-3.8, 6.0, -3.0], s: 0.07, t: 2 },
  { p: [ 0.4, 6.8, -1.8], s: 0.09, t: 0 }, { p: [-1.0, 3.8, -5.6], s: 0.06, t: 1 },
  { p: [ 5.4, 4.8, -2.2], s: 0.08, t: 2 }, { p: [-5.0, 4.4, -1.6], s: 0.07, t: 0 },
  { p: [ 2.8, 7.0, -2.8], s: 0.10, t: 1 }, { p: [-2.6, 6.5, -4.0], s: 0.08, t: 2 },
]

function FloatingStar({ position, size, type, themeColors }) {
  const ref = useRef()
  const offset = position[0] * 0.31 + position[2] * 0.19
  const [c0, c1, c2] = themeColors
  const c = [c0, c1, c2][type % 3]
  useFrame((state) => {
    if (!ref.current) return
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7 + offset) * 0.14
    ref.current.rotation.y = state.clock.elapsedTime * (type === 2 ? 0.8 : 0.3)
  })
  return (
    <group ref={ref} position={position}>
      {type === 0 && (
        <>
          <mesh><boxGeometry args={[size*1.6, size*0.45, size*0.3]} /><meshBasicMaterial color={c} /></mesh>
          <mesh><boxGeometry args={[size*0.45, size*1.6, size*0.3]} /><meshBasicMaterial color={c} /></mesh>
        </>
      )}
      {type === 1 && (
        <>
          <mesh position={[-size*0.33, size*0.1, 0]}><sphereGeometry args={[size*0.52, 8, 8]} /><meshBasicMaterial color={c} /></mesh>
          <mesh position={[ size*0.33, size*0.1, 0]}><sphereGeometry args={[size*0.52, 8, 8]} /><meshBasicMaterial color={c} /></mesh>
          <mesh position={[0, -size*0.3, 0]} rotation={[0, 0, Math.PI/4]}><boxGeometry args={[size*0.9, size*0.9, size*0.3]} /><meshBasicMaterial color={c} /></mesh>
        </>
      )}
      {type === 2 && (
        <mesh rotation={[0.3, 0, Math.PI/4]}><boxGeometry args={[size*1.1, size*1.1, size*0.35]} /><meshBasicMaterial color={c} /></mesh>
      )}
    </group>
  )
}

const THEME_DECO_COLORS = {
  night:  ['#FF80C8', '#FFB0DD', '#FFD8F0'],
  dawn:   ['#FFD040', '#FFE888', '#FFF4C0'],
  forest: ['#60CC78', '#9ADDA8', '#C8EDCA'],
}

function SceneBackground({ theme }) {
  const tc = {
    night:  { sky: '#FFDAF5', sky2: '#FFB8E8', plat: '#F8D8EE', edge: '#EDA8D0' },
    dawn:   { sky: '#FFF8E0', sky2: '#FFEEA0', plat: '#FFE8A8', edge: '#F5CC60' },
    forest: { sky: '#E8F8EC', sky2: '#C8EDCA', plat: '#C4DEC0', edge: '#8CBC90' },
  }[theme] || {}
  const decoColors = THEME_DECO_COLORS[theme] || THEME_DECO_COLORS.night

  return (
    <group>
      {/* Sky backdrop slab */}
      <mesh position={[-0.5, 2.8, -8.5]}>
        <boxGeometry args={[26, 16, 0.5]} />
        <meshBasicMaterial color={tc.sky} />
      </mesh>
      {/* Lower sky band (slightly darker) */}
      <mesh position={[-0.5, -1.5, -8.0]}>
        <boxGeometry args={[26, 4, 0.5]} />
        <meshBasicMaterial color={tc.sky2} />
      </mesh>
      {/* Platform under room */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[ROOM_W + 1.4, 0.28, ROOM_D + 1.4]} />
        <meshLambertMaterial color={tc.plat} />
      </mesh>
      {/* Platform step */}
      <mesh position={[0, -0.42, 0]}>
        <boxGeometry args={[ROOM_W + 0.9, 0.18, ROOM_D + 0.9]} />
        <meshLambertMaterial color={tc.edge} />
      </mesh>
      {/* Platform drop shadow */}
      <mesh position={[0, -0.52, 0]}>
        <boxGeometry args={[ROOM_W + 0.5, 0.12, ROOM_D + 0.5]} />
        <meshLambertMaterial color={tc.edge} />
      </mesh>
      {/* Floating deco */}
      {BG_DECO.map((d, i) => (
        <FloatingStar key={i} position={d.p} size={d.s} type={d.t} themeColors={decoColors} />
      ))}
    </group>
  )
}

// ─── Floor ───────────────────────────────────────────────────────────────────
const ROOM_W = 5, ROOM_D = 5
const FLOOR_PAL = {
  night:  ['#FFF0FA', '#FDDAEF'],
  dawn:   ['#FFFCF0', '#FFE8B8'],
  forest: ['#F0FBF2', '#D4EDDA'],
}
function Floor({ theme }) {
  const [c1, c2] = FLOOR_PAL[theme] || FLOOR_PAL.night
  const tiles = []
  for (let x = 0; x < ROOM_W; x++) {
    for (let z = 0; z < ROOM_D; z++) {
      const cx = x - ROOM_W / 2 + 0.5
      const cz = z - ROOM_D / 2 + 0.5
      tiles.push(
        <mesh key={`${x}-${z}`} position={[cx, 0, cz]} receiveShadow>
          <boxGeometry args={[0.99, 0.04, 0.99]} />
          <Lam color={(x + z) % 2 === 0 ? c1 : c2} />
        </mesh>
      )
    }
  }
  return <group>{tiles}</group>
}

// ─── Room shell ───────────────────────────────────────────────────────────────
function RoomShell({ theme }) {
  const tc = {
    night: {
      wall: '#FFF0F8', wallSide: '#FCEAF5',
      wains: '#F8D0E8', wainTop: '#F0AACE', trim: '#E080B8', accent: '#C850A0',
      curtain: '#F07AAA', sheer: '#FFD0E8',
    },
    dawn: {
      wall: '#FFF8E8', wallSide: '#FFF4D8',
      wains: '#FFE4A0', wainTop: '#F5CC70', trim: '#E8B040', accent: '#CC8820',
      curtain: '#F5CB60', sheer: '#FFF0B0',
    },
    forest: {
      wall: '#EEFAF0', wallSide: '#E4F5E6',
      wains: '#C0DDBF', wainTop: '#98CC9D', trim: '#68B872', accent: '#48905A',
      curtain: '#88C890', sheer: '#C8E8C8',
    },
  }[theme] || {}

  const hw = ROOM_W / 2, hd = ROOM_D / 2
  const WH = 3.4  // tall walls — camera won't see over them

  return <group>
    {/* ── Back wall ──────────────────────────────────── */}
    <mesh position={[0, WH / 2, -hd]} receiveShadow>
      <boxGeometry args={[ROOM_W + 0.1, WH, 0.1]} /><Lam color={tc.wall} />
    </mesh>
    {/* Wallpaper top border */}
    <Box p={[0, WH - 0.08, -hd + 0.06]} s={[ROOM_W + 0.1, 0.16, 0.065]} c={tc.trim} />
    {/* Wainscoting */}
    <Box p={[0, 0.37, -hd + 0.055]} s={[ROOM_W + 0.1, 0.74, 0.055]} c={tc.wains} />
    <Box p={[0, 0.77, -hd + 0.065]} s={[ROOM_W + 0.1, 0.042, 0.065]} c={tc.wainTop} />
    <Box p={[0, 0.04, -hd + 0.065]} s={[ROOM_W + 0.1, 0.08, 0.065]} c={tc.trim} />

    {/* ── Left wall ──────────────────────────────────── */}
    <mesh position={[-hw, WH / 2, 0]} receiveShadow>
      <boxGeometry args={[0.1, WH, ROOM_D + 0.1]} /><Lam color={tc.wallSide} />
    </mesh>
    <Box p={[-hw + 0.055, WH - 0.08, 0]} s={[0.065, 0.16, ROOM_D + 0.1]} c={tc.trim} />
    <Box p={[-hw + 0.05, 0.37, 0]} s={[0.055, 0.74, ROOM_D + 0.1]} c={tc.wains} />
    <Box p={[-hw + 0.065, 0.77, 0]} s={[0.065, 0.042, ROOM_D + 0.1]} c={tc.wainTop} />
    <Box p={[-hw + 0.065, 0.04, 0]} s={[0.065, 0.08, ROOM_D + 0.1]} c={tc.trim} />

    {/* ── Window (back wall, left) ──────────────────── */}
    {/* White frame */}
    <Box p={[-0.9, 1.8, -hd + 0.05]} s={[0.96, 0.96, 0.055]} c={P.white} />
    {/* Sky glass */}
    <Box p={[-0.9, 1.8, -hd + 0.08]} s={[0.82, 0.82, 0.03]} c="#BEE3F8" />
    {/* Cross dividers */}
    <Box p={[-0.9, 1.8, -hd + 0.10]} s={[0.018, 0.82, 0.025]} c={P.white} />
    <Box p={[-0.9, 1.8, -hd + 0.10]} s={[0.82, 0.018, 0.025]} c={P.white} />
    {/* Curtain rod */}
    <Cyl p={[-0.9, 2.3, -hd + 0.13]} r={0.016} h={1.08} c={tc.trim} rot={[0, 0, Math.PI / 2]} sides={8} />
    <Sphere p={[-1.42, 2.3, -hd + 0.13]} r={0.030} c={tc.trim} sides={8} />
    <Sphere p={[-0.38, 2.3, -hd + 0.13]} r={0.030} c={tc.trim} sides={8} />
    {/* Left curtain drape */}
    <mesh position={[-1.26, 1.82, -hd + 0.13]} rotation={[0, 0, 0.14]}>
      <boxGeometry args={[0.20, 0.88, 0.055]} /><Lam color={tc.curtain} />
    </mesh>
    {/* Right curtain drape */}
    <mesh position={[-0.54, 1.82, -hd + 0.13]} rotation={[0, 0, -0.14]}>
      <boxGeometry args={[0.20, 0.88, 0.055]} /><Lam color={tc.curtain} />
    </mesh>

    {/* ── Back wall decorations ──────────────────────── */}
    {/* Picture frame */}
    <Box p={[1.48, 1.9, -hd + 0.07]} s={[0.52, 0.42, 0.042]} c={tc.trim} />
    <Box p={[1.48, 1.9, -hd + 0.10]} s={[0.38, 0.28, 0.03]} c={tc.sheer} />
    {/* 3 dot deco row */}
    {[0.08, 0.40, 0.72].map((ox, i) => (
      <mesh key={i} position={[ox, 2.14, -hd + 0.08]}>
        <sphereGeometry args={[0.038, 8, 8]} /><Lam color={tc.accent} />
      </mesh>
    ))}

    {/* ── Left wall: heart deco ─────────────────────── */}
    <Sphere p={[-hw + 0.09, 1.56, -0.44]} r={0.052} c={tc.accent} sides={8} />
    <Sphere p={[-hw + 0.09, 1.56, -0.57]} r={0.052} c={tc.accent} sides={8} />
    <mesh position={[-hw + 0.09, 1.49, -0.505]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[0.068, 0.068, 0.05]} /><Lam color={tc.accent} />
    </mesh>

    {/* ── Rug ───────────────────────────────────────── */}
    <mesh position={[0.2, 0.041, 0.3]} receiveShadow>
      <boxGeometry args={[2.4, 0.016, 1.6]} /><Lam color={tc.trim} />
    </mesh>
    <mesh position={[0.2, 0.043, 0.3]} receiveShadow>
      <boxGeometry args={[1.7, 0.017, 1.05]} /><Lam color={tc.accent} />
    </mesh>
    {/* Rug center diamond */}
    <mesh position={[0.2, 0.045, 0.3]} rotation={[0, Math.PI / 4, 0]}>
      <boxGeometry args={[0.55, 0.018, 0.55]} /><Lam color={tc.sheer} />
    </mesh>

    {/* ── Floor lamp (corner) ───────────────────────── */}
    <Cyl p={[2.0, 0.88, -1.85]} r={0.026} h={1.76} c={P.greyL} />
    <mesh position={[2.0, 1.78, -1.85]}>
      <coneGeometry args={[0.19, 0.23, 14, 1, true]} />
      <Lam color={tc.sheer} transparent opacity={0.88} />
    </mesh>
    <mesh position={[2.0, 1.78, -1.85]}>
      <sphereGeometry args={[0.042, 10, 10]} />
      <meshLambertMaterial color="#FFFDE8" emissive="#FFE040" emissiveIntensity={0.85} />
    </mesh>
    <Cyl p={[2.0, 0.04, -1.85]} r={0.09} h={0.08} c={P.greyL} sides={12} />
    <pointLight position={[2.0, 1.7, -1.85]} intensity={0.7} color="#FFE8A0" distance={4.5} />
  </group>
}

// ─── Ghost furniture preview ──────────────────────────────────────────────────
function GhostFurniture({ itemId, position }) {
  const Comp = FURNITURE[itemId]
  if (!Comp) return null
  return (
    <group position={position}>
      <Comp pos={[0, 0, 0]} />
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 20]} />
        <meshLambertMaterial color="#4444FF" transparent opacity={0.18} />
      </mesh>
    </group>
  )
}

// ─── Placed item wrapper (click to select in edit mode) ───────────────────────
function PlacedItem({ item, editMode, isSelected, onClick }) {
  const Comp = FURNITURE[item.itemId]
  const shopItem = SHOP_ITEMS.find((i) => i.id === item.itemId)
  if (!Comp) return null

  // Convert stored x/y (0–100%) into world coords
  const wx = (item.x / 100) * ROOM_W - ROOM_W / 2
  const wz = (item.y / 100) * ROOM_D - ROOM_D / 2

  return (
    <group
      position={[wx, 0, wz]}
      onClick={(e) => { if (editMode) { e.stopPropagation(); onClick() } }}
    >
      <Comp pos={[0, 0, 0]} />
      {isSelected && (
        <>
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.46, 0.55, 24]} />
            <meshLambertMaterial color="#2563EB" transparent opacity={0.7} />
          </mesh>
          <pointLight intensity={0.5} color="#2563EB" distance={1.5} />
        </>
      )}
      {(editMode && shopItem) && (
        <Billboard position={[0, 0.95, 0]}>
          <Text fontSize={0.09} color="#2563EB" anchorX="center" anchorY="middle"
            outlineColor="white" outlineWidth={0.01}>
            {shopItem.name}
          </Text>
        </Billboard>
      )}
    </group>
  )
}

// ─── Floor hit plane (invisible, for click-to-walk & click-to-place) ─────────
function FloorHit({ onClick }) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.045, 0]}
      onClick={onClick}
    >
      <planeGeometry args={[ROOM_W, ROOM_D]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

// ─── Walk marker (X on floor) ─────────────────────────────────────────────────
function WalkMarker({ position }) {
  return (
    <group position={[position[0], 0.06, position[2]]}>
      {[-1, 1].map((s, i) => (
        <mesh key={i} rotation={[0, Math.PI / 4 * s, 0]}>
          <boxGeometry args={[0.3, 0.02, 0.04]} />
          <meshLambertMaterial color="#2563EB" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({
  theme, placedItems, editMode, selectedInstanceId,
  onSelectItem, onFloorClick, ghostItemId, charTarget,
  hasMoved, playerName,
}) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.0} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={0.85}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5} shadow-camera-right={5}
        shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-camera-near={0.5} shadow-camera-far={25}
      />

      <SceneBackground theme={theme} />
      <RoomShell theme={theme} />
      <Floor theme={theme} />

      {/* Character */}
      <Character target={charTarget} />

      {/* Walk marker — only show after first click */}
      {!editMode && hasMoved && (
        <WalkMarker position={charTarget} />
      )}

      {/* Player name tag */}
      <Billboard position={[charTarget[0], 1.85, charTarget[2]]}>
        <Text fontSize={0.11} color="#2563EB" anchorX="center" anchorY="middle"
          outlineColor="white" outlineWidth={0.012}>
          {playerName}
        </Text>
      </Billboard>

      {/* Placed furniture */}
      {placedItems.map((item) => (
        <PlacedItem
          key={item.instanceId}
          item={item}
          editMode={editMode}
          isSelected={selectedInstanceId === item.instanceId}
          onClick={() => onSelectItem(item.instanceId)}
        />
      ))}

      {/* Ghost preview */}
      {ghostItemId && (
        <GhostFurniture itemId={ghostItemId} position={[0, 0, 0]} />
      )}

      {/* Floor click plane */}
      <FloorHit onClick={onFloorClick} />
    </>
  )
}

// ─── Main VirtualRoom ─────────────────────────────────────────────────────────
const THEMES = [
  { id: 'night',  label: '기본'   },
  { id: 'dawn',   label: '따뜻한'  },
  { id: 'forest', label: '숲'     },
]

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const VirtualRoom = () => {
  const room           = useGameStore((s) => s.room)
  const shop           = useGameStore((s) => s.shop)
  const player         = useGameStore((s) => s.player)
  const placeItem      = useGameStore((s) => s.placeItem)
  const moveRoomItem   = useGameStore((s) => s.moveRoomItem)
  const removeRoomItem = useGameStore((s) => s.removeRoomItem)
  const setRoomTheme   = useGameStore((s) => s.setRoomTheme)

  // UI state
  const [editMode,          setEditMode]          = useState(false)
  const [selectedInvItemId, setSelectedInvItemId] = useState(null)   // pending placement
  const [selectedInstId,    setSelectedInstId]    = useState(null)   // in-room selected
  const [charTarget,        setCharTarget]        = useState([0, 0, 0])
  const [hasMoved,          setHasMoved]          = useState(false)

  const inventoryItems = SHOP_ITEMS.filter((i) => shop.inventory.includes(i.id))

  // Click on floor
  const handleFloorClick = useCallback((e) => {
    const {x, z} = e.point
    const wx = clamp(x, -(ROOM_W/2 - 0.5), ROOM_W/2 - 0.5)
    const wz = clamp(z, -(ROOM_D/2 - 0.5), ROOM_D/2 - 0.5)

    if (editMode) {
      if (selectedInstId) {
        // Move selected item
        const px = ((wx + ROOM_W / 2) / ROOM_W) * 100
        const py = ((wz + ROOM_D / 2) / ROOM_D) * 100
        moveRoomItem(selectedInstId, px, py)
        setSelectedInstId(null)
        return
      }
      if (selectedInvItemId) {
        const px = ((wx + ROOM_W / 2) / ROOM_W) * 100
        const py = ((wz + ROOM_D / 2) / ROOM_D) * 100
        placeItem(selectedInvItemId, px, py)
        setSelectedInvItemId(null)
        return
      }
    } else {
      // Walk
      setCharTarget([wx, 0, wz])
      setHasMoved(true)
    }
  }, [editMode, selectedInstId, selectedInvItemId, moveRoomItem, placeItem])

  const toggleEdit = () => {
    setEditMode(v => !v)
    setSelectedInvItemId(null)
    setSelectedInstId(null)
  }

  const handleSelectItem = (instanceId) => {
    setSelectedInstId(prev => prev === instanceId ? null : instanceId)
  }

  const handleDeleteSelected = () => {
    if (selectedInstId) {
      removeRoomItem(selectedInstId)
      setSelectedInstId(null)
    }
  }

  const isPlacing = editMode && (selectedInvItemId || selectedInstId)

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{room.name}</h1>
          <p className={styles.subtitle}>
            {editMode
              ? (selectedInstId ? '이동 위치를 클릭하거나 삭제하세요'
                : selectedInvItemId ? '배치할 위치를 클릭하세요'
                : '가구를 선택하거나 배치된 가구를 클릭하세요')
              : '방 안을 클릭하면 캐릭터가 이동해요'}
          </p>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.themeRow}>
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`${styles.themeBtn} ${room.theme === t.id ? styles.active : ''}`}
                onClick={() => setRoomTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            className={`${styles.editBtn} ${editMode ? styles.editBtnActive : ''}`}
            onClick={toggleEdit}
          >
            {editMode
              ? <><Check size={13} strokeWidth={2.5} /> 완료</>
              : <><Pencil size={13} strokeWidth={1.75} /> 편집</>}
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className={`${styles.canvasWrap} ${isPlacing ? styles.placing : ''}`}>
        <Canvas
          shadows
          camera={{ position: [5.5, 8.5, 5.5], fov: 36 }}
          gl={{ antialias: true }}
          style={{ background:
            room.theme === 'dawn' ? '#FFF8E0' :
            room.theme === 'forest' ? '#E8F8EC' : '#FFDAF5'
          }}
        >
          <Suspense fallback={null}>
            <Scene
              theme={room.theme}
              placedItems={room.placedItems}
              editMode={editMode}
              selectedInstanceId={selectedInstId}
              onSelectItem={handleSelectItem}
              onFloorClick={handleFloorClick}
              ghostItemId={editMode ? selectedInvItemId : null}
              charTarget={charTarget}
              hasMoved={hasMoved}
              playerName={player.name}
            />
          </Suspense>
        </Canvas>

        {/* Mode pill */}
        <AnimatePresence>
          {editMode && (
            <motion.div
              className={styles.modePill}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              {selectedInstId
                ? '클릭 → 이동  /  삭제 버튼 → 제거'
                : selectedInvItemId
                ? '바닥을 클릭해서 배치'
                : '가구를 선택하거나 방 안 가구를 클릭'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Edit toolbar: shown when item is selected in room */}
      <AnimatePresence>
        {editMode && selectedInstId && (
          <motion.div
            className={styles.editToolbar}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
          >
            <span className={styles.toolbarLabel}>
              {SHOP_ITEMS.find((i) =>
                i.id === room.placedItems.find((p) => p.instanceId === selectedInstId)?.itemId
              )?.name ?? '선택됨'}
            </span>
            <div className={styles.toolbarBtns}>
              <button className={styles.toolbarMove}
                onClick={() => {/* already in move mode */}}>
                바닥 클릭으로 이동
              </button>
              <button className={styles.toolbarDelete} onClick={handleDeleteSelected}>
                <Trash2 size={13} strokeWidth={2} /> 삭제
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inventory */}
      <AnimatePresence>
        {editMode && (
          <motion.div
            className={styles.inventorySection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <div className={styles.sectionTitle}>보유 아이템 — 선택 후 바닥 클릭으로 배치</div>
            <div className={styles.inventoryGrid}>
              {inventoryItems.length === 0 ? (
                <div className={styles.invEmpty}>상점에서 아이템을 구매해 보세요</div>
              ) : (
                inventoryItems.map((item) => (
                  <motion.button
                    key={item.id}
                    className={`${styles.invItem} ${selectedInvItemId === item.id ? styles.selectedInv : ''}`}
                    onClick={() => {
                      setSelectedInstId(null)
                      setSelectedInvItemId(prev => prev === item.id ? null : item.id)
                    }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    <span className={styles.invEmoji}>{item.emoji}</span>
                    <span className={styles.invName}>{item.name}</span>
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VirtualRoom
