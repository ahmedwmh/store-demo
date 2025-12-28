'use client'

import Image from 'next/image'

type LogosProps = {
  className?: string
}

export function Logos({ className }: LogosProps) {
  return (
    <div className={className}>
      <h5 className="tagline mb-6 text-center text-n-1/50">
        متجر موثوق به من قبل آلاف العملاء
      </h5>
      <ul className="flex">
        {[1, 2, 3, 4, 5].map((item) => (
          <li key={item} className="flex items-center justify-center flex-1 h-[8.5rem]">
            <div className="w-[8.375rem] h-[2.25rem] bg-n-7/50 rounded-lg flex items-center justify-center border border-n-1/10">
              <span className="text-n-3 text-sm font-semibold">شريك {item}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

