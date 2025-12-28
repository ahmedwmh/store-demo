'use client'

import Image from 'next/image'
import { Users } from 'lucide-react'

type NotificationProps = {
  className?: string
  title: string
}

export function Notification({ className, title }: NotificationProps) {
  return (
    <div
      className={`flex items-center p-4 pr-6 bg-[#474060]/40 backdrop-blur border border-n-1/10 rounded-2xl ${
        className || ""
      }`}
    >
      <div className="mr-5">
        <div className="w-[3.25rem] h-[3.25rem] rounded-xl bg-gradient-to-br from-color-1 to-color-5 flex items-center justify-center">
          <Users className="w-6 h-6 text-n-1" />
        </div>
      </div>
      <div className="flex-1">
        <h6 className="mb-1 font-semibold text-base text-n-1">{title}</h6>
        <div className="flex items-center justify-between">
          <ul className="flex -m-0.5">
            {[1, 2, 3].map((item, index) => (
              <li
                className={`flex w-6 h-6 border-2 border-[#2E2A41] rounded-full overflow-hidden bg-n-7 ${
                  index !== 0 ? "-ml-2" : ""
                }`}
                key={index}
              >
                <div className="w-full h-full bg-gradient-to-br from-color-1 to-color-2"></div>
              </li>
            ))}
          </ul>
          <div className="body-2 text-[#6C7275]">منذ دقيقة</div>
        </div>
      </div>
    </div>
  )
}
