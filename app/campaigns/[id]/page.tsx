import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { CampaignDetailClient } from './CampaignDetailClient'
import type { CampaignWithCreatives } from '@/types'

export default async function CampaignDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!campaign) notFound()

  const { data: creatives } = await supabase
    .from('creatives')
    .select('*')
    .eq('campaign_id', params.id)
    .order('created_at', { ascending: true })

  const campaignWithCreatives: CampaignWithCreatives = {
    ...campaign,
    creatives: creatives ?? [],
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex ml-60 overflow-hidden">
        <CampaignDetailClient campaign={campaignWithCreatives} />
      </div>
    </div>
  )
}
