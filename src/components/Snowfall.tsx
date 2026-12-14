import { useEffect, useRef } from 'react'

interface Flake {
  x: number
  y: number
  size: number
  speedY: number
  swayAmp: number
  swayFreq: number
  swayPhase: number
  rotation: number
  rotSpeed: number
  opacity: number
  variant: number
}

const SPRITE_SIZE = 64

function createSnowflakeSprites(): HTMLCanvasElement[] {
  const variants = 4
  const sprites: HTMLCanvasElement[] = []
  const cx = SPRITE_SIZE / 2
  const cy = SPRITE_SIZE / 2
  const r = SPRITE_SIZE * 0.42

  for (let v = 0; v < variants; v++) {
    const offscreen = document.createElement('canvas')
    offscreen.width = SPRITE_SIZE
    offscreen.height = SPRITE_SIZE
    const ctx = offscreen.getContext('2d')
    if (!ctx) continue

    ctx.translate(cx, cy)
    ctx.strokeStyle = 'rgba(240, 246, 255, 0.94)'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    for (let arm = 0; arm < 6; arm++) {
      ctx.save()
      ctx.rotate((arm * Math.PI) / 3)

      ctx.lineWidth = v === 2 ? 2.1 : 1.8
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -r)
      ctx.stroke()

      if (v === 0) {
        ctx.lineWidth = 1.45
        for (const frac of [0.42, 0.72]) {
          const yPos = -r * frac
          const bLen = r * (frac === 0.42 ? 0.28 : 0.2)
          ctx.beginPath()
          ctx.moveTo(0, yPos)
          ctx.lineTo(-bLen * 0.75, yPos - bLen * 0.65)
          ctx.moveTo(0, yPos)
          ctx.lineTo(bLen * 0.75, yPos - bLen * 0.65)
          ctx.stroke()
        }
      } else if (v === 1) {
        ctx.lineWidth = 1.4
        const y1 = -r * 0.55
        const b1 = r * 0.25
        ctx.beginPath()
        ctx.moveTo(0, y1)
        ctx.lineTo(-b1 * 0.7, y1 - b1 * 0.7)
        ctx.moveTo(0, y1)
        ctx.lineTo(b1 * 0.7, y1 - b1 * 0.7)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(0, -r * 0.88, 1.8, 0, Math.PI * 2)
        ctx.stroke()
      } else if (v === 2) {
        ctx.lineWidth = 1.35
        const yMid = -r * 0.5
        const b2 = r * 0.24
        ctx.beginPath()
        ctx.moveTo(-b2 * 0.65, yMid - b2 * 0.5)
        ctx.lineTo(0, yMid)
        ctx.lineTo(b2 * 0.65, yMid - b2 * 0.5)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, -r * 0.26)
        ctx.lineTo(r * 0.13, -r * 0.13)
        ctx.stroke()
      } else {
        ctx.lineWidth = 1.35
        for (const frac of [0.35, 0.6, 0.82]) {
          const yPos = -r * frac
          const bLen = r * (0.28 - frac * 0.14)
          ctx.beginPath()
          ctx.moveTo(0, yPos)
          ctx.lineTo(-bLen * 0.75, yPos - bLen * 0.6)
          ctx.moveTo(0, yPos)
          ctx.lineTo(bLen * 0.75, yPos - bLen * 0.6)
          ctx.stroke()
        }
      }

      ctx.restore()
    }

    if (v === 1 || v === 2) {
      ctx.lineWidth = 1.3
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3
        const hx = Math.cos(angle) * (r * 0.22)
        const hy = Math.sin(angle) * (r * 0.22)
        if (i === 0) ctx.moveTo(hx, hy)
        else ctx.lineTo(hx, hy)
      }
      ctx.closePath()
      ctx.stroke()
    }

    sprites.push(offscreen)
  }

  return sprites
}

function getTargetCount(width: number): number {
  if (width < 640) return 38
  if (width < 1024) return 65
  return 90
}

function makeFlake(width: number, height: number, variantCount: number, randomY: boolean): Flake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -24 - Math.random() * 40,
    size: 10 + Math.random() * 10,
    speedY: 18 + Math.random() * 24,
    swayAmp: 12 + Math.random() * 22,
    swayFreq: 0.45 + Math.random() * 0.65,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.55,
    opacity: 0.34 + Math.random() * 0.42,
    variant: Math.floor(Math.random() * variantCount),
  }
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sprites = createSnowflakeSprites()
    if (sprites.length === 0) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery.matches
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let flakes: Flake[] = []
    let rafId = 0
    let lastTime = 0
    let elapsed = 0

    const syncCanvasSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const target = getTargetCount(width)
      if (flakes.length < target) {
        while (flakes.length < target) {
          flakes.push(makeFlake(width, height, sprites.length, true))
        }
      } else if (flakes.length > target) {
        flakes.length = target
      }
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const renderFrame = (now: number) => {
      if (reducedMotion || document.hidden) {
        stopLoop()
        return
      }

      if (!lastTime) lastTime = now
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += dt

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speedY * dt
        f.rotation += f.rotSpeed * dt
        const swayX = f.x + Math.sin(elapsed * f.swayFreq + f.swayPhase) * f.swayAmp

        if (f.y > height + 24) {
          flakes[i] = makeFlake(width, height, sprites.length, false)
          continue
        }

        ctx.save()
        ctx.globalAlpha = f.opacity
        ctx.translate(swayX, f.y)
        ctx.rotate(f.rotation)
        ctx.drawImage(sprites[f.variant], -f.size / 2, -f.size / 2, f.size, f.size)
        ctx.restore()
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (reducedMotion || document.hidden || rafId) return
      lastTime = 0
      rafId = requestAnimationFrame(renderFrame)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches
      if (reducedMotion) {
        stopLoop()
        ctx.clearRect(0, 0, width, height)
      } else {
        startLoop()
      }
    }

    syncCanvasSize()
    if (!reducedMotion && !document.hidden) {
      startLoop()
    }

    window.addEventListener('resize', syncCanvasSize)
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', handleMotionChange)

    return () => {
      stopLoop()
      window.removeEventListener('resize', syncCanvasSize)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="snowfall-canvas fixed inset-0 pointer-events-none z-0 print:hidden"
    />
  )
}
