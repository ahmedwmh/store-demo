'use client'

import { Loader2 } from 'lucide-react'

type GeneratingProps = {
  className?: string
}

export function Generating({ className }: GeneratingProps) {
  return (
    <div
      className={`flex items-center h-[3.375rem] px-6 bg-n-8/80 rounded-[1.6875rem] ${
        className || ""
      } text-base text-n-1`}
    >
      <Loader2 className="w-5 h-5 mr-4 animate-spin text-color-1" />
      <span className="animate-pulse">جاري التحميل...</span>
    </div>
  )
}
