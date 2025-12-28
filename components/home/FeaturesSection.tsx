import { Card, CardContent } from "@/components/ui/card"
import { Smartphone, Download, Truck, Shield } from "lucide-react"

const features = [
  { icon: Smartphone, title: 'تسجيل دخول سهل', desc: 'تسجيل دخول آمن عبر WhatsApp بدون كلمات مرور مع نظام OTP', color: 'color-1', gradient: 'from-color-1/30 to-color-1/10' },
  { icon: Download, title: 'تحميل فوري', desc: 'احصل على منتجاتك الرقمية فوراً بعد الشراء مع حماية كاملة', color: 'color-2', gradient: 'from-color-2/30 to-color-2/10' },
  { icon: Truck, title: 'شحن سريع', desc: 'تتبع طلباتك من البداية حتى الاستلام مع تحديثات فورية', color: 'color-4', gradient: 'from-color-4/30 to-color-4/10' },
  { icon: Shield, title: 'أمان كامل', desc: 'معاملات آمنة ومحمية مع ضمان الجودة والاسترجاع', color: 'color-5', gradient: 'from-color-5/30 to-color-5/10' },
]

export function FeaturesSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="container relative z-2">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index}
              className="group relative overflow-hidden glass border-n-1/10 glass-card-hover"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              
              <CardContent className="p-8 text-center relative z-10">
                <div className="relative mb-6">
                  <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${feature.gradient} flex items-center justify-center mx-auto group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                    <feature.icon className={`h-10 w-10 text-${feature.color}`} />
                  </div>
                </div>
                
                <h3 className="h6 mb-3 text-n-1 group-hover:text-color-1 transition-colors font-baloo">{feature.title}</h3>
                <p className="body-2 text-n-3 leading-relaxed font-baloo">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

