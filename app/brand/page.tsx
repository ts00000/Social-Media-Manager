import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { BrandPageClient } from './BrandPageClient'
import type { Brand, BrandAsset } from '@/types'

export default async function BrandPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: brand } = await supabase.from('brand').select('*').single()
  const { data: assets } = await supabase
    .from('brand_assets')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-60 overflow-hidden">
        <TopBar title="Brand Library" />
        <div className="flex-1 overflow-y-auto p-8">
          <BrandPageClient
            initialBrand={brand as Brand}
            initialAssets={(assets ?? []) as BrandAsset[]}
          />
        </div>
      </div>
    </div>
  )
}
