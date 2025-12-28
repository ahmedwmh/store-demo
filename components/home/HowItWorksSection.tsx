import { Card, CardContent } from "@/components/ui/card"
import { Search, ShoppingBag, Check } from "lucide-react"

const steps = [
  { 
    step: '01', 
    title: 'تصفح المنتجات', 
    desc: 'استكشف مجموعتنا الواسعة من المنتجات الرقمية والفيزيائية', 
    icon: Search,
    color: 'color-1'
  },
  { 
    step: '02', 
    title: 'أضف للسلة', 
    desc: 'اختر المنتجات المفضلة لديك وأضفها إلى سلة التسوق', 
    icon: ShoppingBag,
    color: 'color-2'
  },
  { 
    step: '03', 
    title: 'اكمل الطلب', 
    desc: 'أكمل عملية الشراء بسهولة وأمان واحصل على منتجاتك', 
    icon: Check,
    color: 'color-4'
  },
]

export function HowItWorksSection() {
  return (
    <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
      {steps.map((item, index) => (
        <div key={index} className="relative">
          {/* Step Number */}
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br from-${item.color}/30 to-${item.color}/10 flex items-center justify-center border-2 border-${item.color}/30`}>
              <span className={`text-2xl font-bold text-${item.color} font-baloo`}>{item.step}</span>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-n-6 to-transparent" />
          </div>
          
          {/* Content */}
          <Card className="glass border-n-1/10 glass-card-hover group h-full">
            <CardContent className="p-6">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br from-${item.color}/20 to-${item.color}/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <item.icon className={`h-7 w-7 text-${item.color}`} />
              </div>
              <h3 className="h6 mb-3 text-n-1 font-baloo">{item.title}</h3>
              <p className="body-2 text-n-3 font-baloo">{item.desc}</p>
            </CardContent>
          </Card>
          
          {/* Connecting Line (Desktop) */}
          {index < 2 && (
            <div className="hidden md:block absolute top-8 left-full w-full h-px">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-n-6 via-color-1/30 to-n-6" />
              <div className={`absolute top-1/2 right-0 w-3 h-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-${item.color}/50`} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

