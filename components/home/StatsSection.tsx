import { Card, CardContent } from "@/components/ui/card"
import { Package, Users, ShoppingBag, Award } from "lucide-react"

interface StatsSectionProps {
  stats: {
    products: number
    users: number
    orders: number
    categories: number
  }
}

const statsData = [
  { icon: Package, label: 'منتج متاح', color: 'color-1', gradient: 'from-color-1/20 to-color-1/5' },
  { icon: Users, label: 'عميل سعيد', color: 'color-2', gradient: 'from-color-2/20 to-color-2/5' },
  { icon: ShoppingBag, label: 'طلب مكتمل', color: 'color-4', gradient: 'from-color-4/20 to-color-4/5' },
  { icon: Award, label: 'فئة متنوعة', color: 'color-5', gradient: 'from-color-5/20 to-color-5/5' },
]

export function StatsSection({ stats }: StatsSectionProps) {
  const values = [stats.products, stats.users, stats.orders, stats.categories]

  return (
    <section className="relative overflow-hidden">
      <div className="container relative z-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {statsData.map((stat, index) => (
            <Card 
              key={index}
              className="group relative overflow-hidden glass border-n-1/10 glass-card-hover"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              
              <CardContent className="p-6 text-center relative z-10">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${stat.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className={`w-8 h-8 text-${stat.color}`} />
                </div>
                <div className={`text-4xl md:text-5xl font-bold mb-2 text-${stat.color} font-baloo group-hover:scale-105 transition-transform duration-300`}>
                  {values[index]}+
                </div>
                <div className="body-2 text-n-2 font-medium font-baloo">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

