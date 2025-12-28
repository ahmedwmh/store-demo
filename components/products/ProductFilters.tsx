'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { X, Filter } from 'lucide-react'

type Category = {
  id: string
  name: string
  nameAr?: string | null
}

type ProductFiltersProps = {
  categories?: Category[]
}

export function ProductFilters({ categories = [] }: ProductFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const type = searchParams.get('type') || 'all'
  const categoryId = searchParams.get('categoryId') || 'all'

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    
    params.delete('page') // Reset to first page on filter change
    router.push(`/products?${params.toString()}`)
  }

  const clearFilters = () => {
    const params = new URLSearchParams()
    const search = searchParams.get('search')
    if (search) {
      params.set('search', search)
    }
    router.push(`/products?${params.toString()}`)
  }

  const hasActiveFilters = (type && type !== 'all') || (categoryId && categoryId !== 'all')

  return (
    <div className="glass p-6 rounded-2xl border border-n-1/10 font-baloo">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-color-1/20 to-color-1/5 flex items-center justify-center">
            <Filter className="w-5 h-5 text-color-1" />
          </div>
          <h3 className="font-baloo h6 text-n-1">الفلاتر</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="font-baloo h-8 px-3 text-xs text-n-3 hover:text-n-1 hover:bg-n-7/50"
          >
            <X className="h-3 w-3 ml-1" />
            مسح الكل
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {/* Type Filter */}
        <div>
          <Label htmlFor="type" className="font-baloo body-2 text-n-2 mb-3 block">
            نوع المنتج
          </Label>
          <Select value={type} onValueChange={(value) => updateFilter('type', value)}>
            <SelectTrigger 
              id="type"
              className="font-baloo glass border-n-1/10 bg-n-8/50 text-n-1 hover:bg-n-7/50"
            >
              <SelectValue placeholder="جميع الأنواع" />
            </SelectTrigger>
            <SelectContent className="font-baloo glass border-n-1/10 bg-n-8">
              <SelectItem value="all" className="font-baloo text-n-1 hover:bg-n-7/50 focus:bg-n-7/50">
                جميع الأنواع
              </SelectItem>
              <SelectItem value="DIGITAL" className="font-baloo text-n-1 hover:bg-n-7/50 focus:bg-n-7/50">
                منتجات رقمية
              </SelectItem>
              <SelectItem value="PHYSICAL" className="font-baloo text-n-1 hover:bg-n-7/50 focus:bg-n-7/50">
                منتجات فيزيائية
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div>
            <Label htmlFor="category" className="font-baloo body-2 text-n-2 mb-3 block">
              الفئة
            </Label>
            <Select value={categoryId} onValueChange={(value) => updateFilter('categoryId', value)}>
              <SelectTrigger 
                id="category"
                className="font-baloo glass border-n-1/10 bg-n-8/50 text-n-1 hover:bg-n-7/50"
              >
                <SelectValue placeholder="جميع الفئات" />
              </SelectTrigger>
              <SelectContent className="font-baloo glass border-n-1/10 bg-n-8">
                <SelectItem value="all" className="font-baloo text-n-1 hover:bg-n-7/50 focus:bg-n-7/50">
                  جميع الفئات
                </SelectItem>
                {categories.map((cat) => (
                  <SelectItem 
                    key={cat.id} 
                    value={cat.id}
                    className="font-baloo text-n-1 hover:bg-n-7/50 focus:bg-n-7/50"
                  >
                    {cat.nameAr || cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Active Filters Badge */}
        {hasActiveFilters && (
          <div className="pt-4 border-t border-n-1/10">
            <div className="flex flex-wrap gap-2">
              {type !== 'all' && (
                <span className="font-baloo px-3 py-1.5 rounded-lg bg-gradient-to-br from-color-1/20 to-color-1/5 border border-color-1/30 text-color-1 text-xs font-semibold">
                  {type === 'DIGITAL' ? 'رقمي' : 'فيزيائي'}
                </span>
              )}
              {categoryId !== 'all' && categories.find(c => c.id === categoryId) && (
                <span className="font-baloo px-3 py-1.5 rounded-lg bg-gradient-to-br from-color-2/20 to-color-2/5 border border-color-2/30 text-color-2 text-xs font-semibold">
                  {categories.find(c => c.id === categoryId)?.nameAr || categories.find(c => c.id === categoryId)?.name}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
