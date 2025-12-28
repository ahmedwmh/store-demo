import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Award } from "lucide-react"

export function CTASection() {
  return (
    <div className="relative p-0.5 rounded-2xl bg-conic-gradient">
      <div className="relative bg-n-8 rounded-[0.875rem] p-12 md:p-16 lg:p-20">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-color-1/5 via-color-2/5 to-color-5/5 opacity-50 rounded-[0.875rem]" />
        
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-color-4/30 to-color-4/10 flex items-center justify-center">
            <Award className="w-10 h-10 text-color-4" />
          </div>
          <h2 className="h2 mb-4 text-transparent bg-clip-text bg-gradient-to-r from-color-1 via-color-2 to-color-5 font-baloo">
            جاهز للبدء؟
          </h2>
          <p className="body-1 mb-8 text-n-2 font-baloo">
            انضم إلى آلاف العملاء السعداء واكتشف مجموعة واسعة من المنتجات عالية الجودة
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button className="button relative inline-flex items-center justify-center h-12 px-8 text-n-8 transition-all hover:scale-105 bg-n-1 font-baloo">
                <span className="relative z-10">ابدأ التسوق الآن</span>
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button className="button relative inline-flex items-center justify-center h-12 px-8 text-n-1 transition-all hover:scale-105 border-2 border-n-1/30 hover:border-color-1/50 glass font-baloo">
                <span className="relative z-10">إنشاء حساب</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

