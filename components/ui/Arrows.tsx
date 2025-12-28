'use client'

type ArrowsProps = {
  className?: string
  prevClassName?: string
  nextClassName?: string
  onPrev?: () => void
  onNext?: () => void
}

export function Arrows({
  className,
  prevClassName,
  nextClassName,
  onPrev,
  onNext,
}: ArrowsProps) {
  return (
    <div className={`relative z-10 flex ${className || ""}`}>
      <button
        className={`flex items-center justify-center w-10 h-10 rounded-full glass border-n-1/20 hover:border-color-1/50 transition-colors ${
          prevClassName || ""
        }`}
        onClick={onPrev}
      >
        <svg className="w-4 h-4 fill-n-2 hover:fill-color-1 transition-colors" viewBox="0 0 16 16">
          <path d="M8.707 1.707a1 1 0 0 0 0-1.414 1 1 0 0 0-1.414 0l-7 7a1 1 0 0 0 0 1.414l7 7a1 1 0 0 0 1.414-1.414L3.414 9H15a1 1 0 1 0 0-2H3.414l5.293-5.293z" />
        </svg>
      </button>
      <button
        className={`flex items-center justify-center w-10 h-10 rounded-full glass border-n-1/20 hover:border-color-1/50 transition-colors ml-3 ${
          nextClassName || ""
        }`}
        onClick={onNext}
      >
        <svg className="w-4 h-4 fill-n-2 hover:fill-color-1 transition-colors" viewBox="0 0 16 16">
          <path d="M7.293 1.707a1 1 0 0 1 0-1.414 1 1 0 0 1 1.414 0l7 7a1 1 0 0 1 0 1.414l-7 7a1 1 0 0 1-1.414-1.414L12.586 9H1a1 1 0 1 1 0-2h11.586L7.293 1.707z" />
        </svg>
      </button>
    </div>
  )
}

