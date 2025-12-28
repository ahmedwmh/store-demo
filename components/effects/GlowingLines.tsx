'use client'

import { useEffect, useRef } from 'react'

export function GlowingLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const lines: Array<{
      x1: number
      y1: number
      x2: number
      y2: number
      opacity: number
      color: string
    }> = []

    // Create abstract glowing lines (Brainwave style)
    for (let i = 0; i < 20; i++) {
      lines.push({
        x1: Math.random() * canvas.width,
        y1: Math.random() * canvas.height,
        x2: Math.random() * canvas.width,
        y2: Math.random() * canvas.height,
        opacity: Math.random() * 0.2 + 0.1,
        color: i % 6 === 0 
          ? 'rgba(172, 106, 255, 0.3)'  // color-1: Purple
          : i % 6 === 1
          ? 'rgba(255, 200, 118, 0.3)'   // color-2: Orange
          : i % 6 === 2
          ? 'rgba(255, 119, 111, 0.3)'   // color-3: Red/Orange
          : i % 6 === 3
          ? 'rgba(122, 219, 120, 0.3)'   // color-4: Green
          : i % 6 === 4
          ? 'rgba(133, 141, 255, 0.3)'   // color-5: Light Purple
          : 'rgba(255, 152, 226, 0.3)',  // color-6: Pink
      })
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      lines.forEach((line) => {
        // Very slow movement
        line.x1 += (Math.random() - 0.5) * 0.2
        line.y1 += (Math.random() - 0.5) * 0.2
        line.x2 += (Math.random() - 0.5) * 0.2
        line.y2 += (Math.random() - 0.5) * 0.2

        // Draw line with glow
        ctx.strokeStyle = line.color
        ctx.lineWidth = 1.5
        ctx.shadowBlur = 25
        ctx.shadowColor = line.color
        ctx.beginPath()
        ctx.moveTo(line.x1, line.y1)
        ctx.lineTo(line.x2, line.y2)
        ctx.stroke()
        ctx.shadowBlur = 0
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
    />
  )
}

