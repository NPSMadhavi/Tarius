import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import mascot404Img from '../assets/mascot-404.jpg'

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

function FurryMascot({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = mascot404Img
    img.onload = () => {
      if (cancelled) return
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      const w = canvas.width
      const h = canvas.height
      for (let i = 0; i < data.length; i += 4) {
        const px = (i / 4) % w
        const py = Math.floor(i / 4 / w)
        // Preserve opaque white inside the character's eyes
        const inEyeRegion =
          px >= w * 0.57 && px <= w * 0.74 && py >= h * 0.05 && py <= h * 0.14
        if (inEyeRegion) continue

        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        // Key out near-white background pixels smoothly
        if (r > 235 && g > 235 && b > 235) {
          const avg = (r + g + b) / 3
          const alpha = Math.max(0, Math.min(255, (250 - avg) * 18))
          data[i + 3] = alpha
        }
      }
      ctx.putImageData(imageData, 0, 0)
      const tex = new THREE.CanvasTexture(canvas)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.needsUpdate = true
      setTexture(tex)
    }
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.15, 2.15, 32, 32)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const dist = Math.sqrt(x * x + y * y)
      const z = Math.max(0, 0.22 - dist * 0.14)
      pos.setZ(i, z)
    }
    geo.computeVertexNormals()
    const base = new Float32Array(pos.array.length)
    base.set(pos.array)
    return { geometry: geo, basePositions: base }
  }, [])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  useFrame((state) => {
    if (!meshRef.current || reducedMotion) return
    const t = state.clock.getElapsedTime()
    const pos = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3]
      const by = basePositions[i * 3 + 1]
      const bz = basePositions[i * 3 + 2]
      // Animate only the tail region on the left side (bx < -0.32)
      if (bx < -0.32) {
        const weight = Math.min(1, (-0.32 - bx) / 0.7)
        const wag = Math.sin(t * 3.2 - bx * 2.0) * 0.08 * weight
        const swayZ = Math.cos(t * 3.2 - bx * 2.0) * 0.06 * weight
        pos.setXYZ(i, bx + wag * 0.4, by + wag, bz + swayZ)
      } else {
        pos.setXYZ(i, bx, by, bz)
      }
    }
    pos.needsUpdate = true
  })

  if (!texture) return null

  return (
    <mesh ref={meshRef} geometry={geometry} position={[0, -0.26, 0]}>
      <meshStandardMaterial
        map={texture}
        transparent
        alphaTest={0.05}
        roughness={0.75}
        metalness={0.02}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

export interface NotFoundProps {
  onBackHome?: () => void
}

export function NotFound({ onBackHome }: NotFoundProps) {
  const reducedMotion = usePrefersReducedMotion()

  const handleBackHome = () => {
    if (onBackHome) {
      onBackHome()
      return
    }
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  return (
    <main
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 16px',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily: 'inherit',
      }}
    >
      {/* Subtle red dotted wave patterns */}
      <svg
        aria-hidden="true"
        width="320"
        height="220"
        viewBox="0 0 320 220"
        fill="none"
        style={{
          pointerEvents: 'none',
          position: 'absolute',
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 'clamp(140px, 24vw, 340px)',
          height: 'auto',
          opacity: 0.45,
        }}
      >
        {Array.from({ length: 18 }).map((_, col) =>
          Array.from({ length: 8 }).map((__, row) => {
            const x = col * 17 + 8
            const wave = Math.sin(col * 0.45) * 26
            const y = 55 + row * 13 + wave
            return (
              <circle
                key={`l-${col}-${row}`}
                cx={x}
                cy={y}
                r={1.6}
                fill="#e10600"
                fillOpacity={0.22 + (row / 8) * 0.28}
              />
            )
          })
        )}
      </svg>

      <svg
        aria-hidden="true"
        width="320"
        height="220"
        viewBox="0 0 320 220"
        fill="none"
        style={{
          pointerEvents: 'none',
          position: 'absolute',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 'clamp(140px, 24vw, 340px)',
          height: 'auto',
          opacity: 0.45,
        }}
      >
        {Array.from({ length: 18 }).map((_, col) =>
          Array.from({ length: 8 }).map((__, row) => {
            const x = col * 17 + 8
            const wave = Math.cos(col * 0.45) * 26
            const y = 55 + row * 13 + wave
            return (
              <circle
                key={`r-${col}-${row}`}
                cx={x}
                cy={y}
                r={1.6}
                fill="#e10600"
                fillOpacity={0.22 + (row / 8) * 0.28}
              />
            )
          })
        )}
      </svg>

      {/* Center 404 + 3D Character Stage */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '760px',
          width: '100%',
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: 'clamp(250px, 35vw, 360px)',
          }}
        >
          {/* Large 404 Typography */}
          <div
            aria-label="404"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                fontSize: 'clamp(150px, 23vw, 280px)',
                color: '#222222',
                filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.06))',
              }}
            >
              4
            </span>
            <span
              style={{
                margin: '0 clamp(6px, 1.2vw, 18px)',
                display: 'inline-block',
                width: 'clamp(130px, 19vw, 230px)',
                height: 'clamp(130px, 19vw, 230px)',
                borderRadius: '9999px',
                border: 'clamp(22px, 3.4vw, 40px) solid transparent',
                boxSizing: 'border-box',
                background:
                  'linear-gradient(#ffffff, #ffffff) padding-box, linear-gradient(135deg, #ff9a96 0%, #ff5c57 55%, #ffd2d0 100%) border-box',
              }}
            />
            <span
              style={{
                fontSize: 'clamp(150px, 23vw, 280px)',
                color: '#222222',
                filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.06))',
              }}
            >
              4
            </span>
          </div>

          {/* Minimal red confusion lines near top-right of the 0 */}
          <svg
            aria-hidden="true"
            width="44"
            height="44"
            viewBox="0 0 48 48"
            fill="none"
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              top: 'clamp(14px, 2.5vw, 28px)',
              left: '50%',
              transform: 'translateX(clamp(38px, 6vw, 72px))',
              width: 'clamp(30px, 3.5vw, 44px)',
              height: 'clamp(30px, 3.5vw, 44px)',
            }}
          >
            <path d="M12 22L18 8" stroke="#e10600" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M22 26L36 16" stroke="#e10600" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M24 34L40 33" stroke="#e10600" strokeWidth="3.5" strokeLinecap="round" />
          </svg>

          {/* Transparent 3D Canvas overlapping the 0 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: 'translateY(18px)',
              pointerEvents: 'auto',
            }}
          >
            <div
              style={{
                width: 'clamp(180px, 22vw, 260px)',
                height: 'clamp(180px, 22vw, 260px)',
              }}
            >
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [0, 0.35, 3.6], fov: 36 }}
                gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
                style={{ background: 'transparent', width: '100%', height: '100%' }}
              >
                <ambientLight intensity={1.1} />
                <directionalLight position={[2.5, 4.5, 3.5]} intensity={1.45} />
                <directionalLight position={[-3, 2, 2]} intensity={0.6} color="#dbeafe" />
                <FurryMascot reducedMotion={reducedMotion} />
              </Canvas>
            </div>
          </div>
        </div>

        {/* Heading */}
        <h1
          style={{
            marginTop: '12px',
            marginBottom: 0,
            fontSize: 'clamp(28px, 4vw, 42px)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#18181b',
            lineHeight: 1.2,
          }}
        >
          Oops, <span style={{ color: '#e10600' }}>Page Not Found</span>
        </h1>

        {/* Description */}
        <p
          style={{
            marginTop: '12px',
            marginBottom: 0,
            fontSize: 'clamp(14px, 1.4vw, 16px)',
            color: '#52525b',
            maxWidth: '440px',
            lineHeight: 1.5,
          }}
        >
          The page you’re looking for doesn’t exist or has been moved.
        </p>

        {/* Back to Home Button */}
        <button
          type="button"
          onClick={handleBackHome}
          style={{
            marginTop: '28px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            borderRadius: '8px',
            backgroundColor: '#e10600',
            border: 'none',
            padding: '12px 24px',
            fontSize: '15px',
            fontWeight: 600,
            color: '#ffffff',
            boxShadow: '0 8px 20px rgba(225, 6, 0, 0.22)',
            cursor: 'pointer',
          }}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
          </svg>
          Back to Home
        </button>
      </div>
    </main>
  )
}

export default NotFound
