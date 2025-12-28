import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CreditCard, Check } from "lucide-react"

const paymentMethods = [
  { title: 'بطاقات الائتمان والخصم', text: 'جميع البطاقات مدعومة' },
  { title: 'محافظ رقمية', text: 'دفع سريع وآمن' },
  { title: 'تحويل بنكي', text: 'خيارات متعددة للتحويل' },
  { title: 'الدفع عند الاستلام', text: 'متاح للطلبات الفيزيائية' },
]

const paymentIcons = [
  { icon: CreditCard, label: 'بطاقة', rotation: 0 },
  { icon: CreditCard, label: 'محفظة', rotation: 45 },
  { icon: CreditCard, label: 'تحويل', rotation: 90 },
  { icon: CreditCard, label: 'نقدي', rotation: 135 },
  { icon: CreditCard, label: 'أونلاين', rotation: 180 },
  { icon: CreditCard, label: 'آمن', rotation: 225 },
  { icon: CreditCard, label: 'سريع', rotation: 270 },
  { icon: CreditCard, label: 'سهل', rotation: 315 },
]

export function PaymentMethodsSection() {
  return (
    <div className="lg:flex lg:items-center lg:gap-20">
      <div className="max-w-[25rem] mb-10 lg:mb-0">
        <h2 className="h2 mb-6 font-baloo">
          طرق دفع آمنة ومتعددة
        </h2>
        <ul className="space-y-4 mb-8">
          {paymentMethods.map((item, index) => (
            <li key={index} className="flex items-start gap-4">
              <div className="w-6 h-6 rounded-full bg-color-4/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Check className="w-4 h-4 text-color-4" />
              </div>
              <div>
                <h6 className="body-2 text-n-1 mb-1 font-baloo">{item.title}</h6>
                {item.text && (
                  <p className="body-2 text-n-4 font-baloo">{item.text}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <Link href="/products">
          <Button className="button relative inline-flex items-center justify-center h-11 px-7 text-n-8 transition-colors hover:text-color-1 bg-n-1 font-baloo">
            <span className="relative z-10">ابدأ التسوق</span>
          </Button>
        </Link>
      </div>
      
      {/* Payment Icons Circle */}
      <div className="relative lg:flex-1 lg:max-w-[37.5rem]">
        <div className="relative left-1/2 flex w-[22.5rem] aspect-square border border-n-6 rounded-full -translate-x-1/2 scale-75 md:scale-100 mx-auto">
          <div className="flex w-60 aspect-square m-auto border border-n-6 rounded-full">
            <div className="w-[5.75rem] aspect-square m-auto p-[0.1875rem] bg-conic-gradient rounded-full">
              <div className="flex items-center justify-center w-full h-full bg-n-8 rounded-full">
                <CreditCard className="w-12 h-12 text-color-1" />
              </div>
            </div>
          </div>
          
          {/* Payment Method Icons */}
          <ul className="absolute inset-0">
            {paymentIcons.map((method, index) => (
              <li
                key={index}
                className={`absolute top-0 left-1/2 h-1/2 -ml-[1.625rem] origin-bottom`}
                style={{ transform: `rotate(${method.rotation}deg)` }}
              >
                <div
                  className="relative -top-[1.625rem] flex w-[3.25rem] h-[3.25rem] bg-n-7 border border-n-1/15 rounded-xl items-center justify-center"
                  style={{ transform: `rotate(-${method.rotation}deg)` }}
                >
                  <method.icon className="w-5 h-5 text-color-1" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

