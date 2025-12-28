'use client'

import { useEffect, useRef } from 'react'

interface FloatingSphere {
  x: number
  y: number
  size: number
  color: string
  speedX: number
  speedY: number
  opacity: number
}

export function FloatingSpheres() {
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

    // Create floating spheres with Brainwave colors
    const spheres: FloatingSphere[] = []
    const colors = [
      'rgba(172, 106, 255, 0.4)',   // color-1: Purple
      'rgba(255, 200, 118, 0.4)',   // color-2: Orange/Yellow
      'rgba(255, 119, 111, 0.4)',   // color-3: Red/Orange
      'rgba(122, 219, 120, 0.4)',  // color-4: Green
      'rgba(133, 141, 255, 0.4)',  // color-5: Light Purple
      'rgba(255, 152, 226, 0.4)',  // color-6: Pink
    ]

    for (let i = 0; i < 10; i++) {
      spheres.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 200 + 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.4 + 0.2,
      })
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      spheres.forEach((sphere) => {
        // Update position
        sphere.x += sphere.speedX
        sphere.y += sphere.speedY

        // Bounce off edges
        if (sphere.x < 0 || sphere.x > canvas.width) sphere.speedX *= -1
        if (sphere.y < 0 || sphere.y > canvas.height) sphere.speedY *= -1

        // Draw sphere with glow (Brainwave style)
        const gradient = ctx.createRadialGradient(
          sphere.x,
          sphere.y,
          0,
          sphere.x,
          sphere.y,
          sphere.size
        )
        gradient.addColorStop(0, sphere.color)
        gradient.addColorStop(0.5, sphere.color.replace('0.4', '0.2'))
        gradient.addColorStop(1, 'transparent')

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(sphere.x, sphere.y, sphere.size, 0, Math.PI * 2)
        ctx.fill()

        // Add glow effect
        ctx.shadowBlur = 60
        ctx.shadowColor = sphere.color
        ctx.fill()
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

