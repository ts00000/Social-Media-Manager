import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { CampaignList } from '@/components/campaigns/CampaignList'
import type { Campaign } from '@/types'

export default async function CampaignsPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: campaigns } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-60 overflow-hidden">
        <TopBar title="Campaigns" />
        <div className="flex-1 overflow-y-auto p-8">
          <CampaignList campaigns={(campaigns ?? []) as Campaign[]} />
        </div>
      </div>
    </div>
  )
}
