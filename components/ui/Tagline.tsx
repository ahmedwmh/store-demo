'use client'

type TaglineProps = {
  className?: string
  children: React.ReactNode
}

const brackets = (side: 'left' | 'right') => (
  <svg
    className={`w-4 h-4 fill-n-3 ${side === 'left' ? 'mr-1' : 'ml-1'}`}
    viewBox="0 0 4 12"
  >
    <path d={side === 'left' ? 'M0 0h1v12H0z' : 'M3 0h1v12H3z'} />
  </svg>
)

export function Tagline({ className, children }: TaglineProps) {
  return (
    <div className={`tagline flex items-center ${className || ""}`}>
      {brackets("left")}
      <div className="mx-3 text-n-3">{children}</div>
      {brackets("right")}
    </div>
  )
}

