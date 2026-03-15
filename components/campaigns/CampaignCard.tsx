import Link from 'next/link'
import type { Campaign } from '@/types'

interface CampaignCardProps {
  campaign: Campaign
  creativeCount?: number
}

const platformColors: Record<string, string> = {
  instagram: 'bg-pink-100 text-pink-700',
  facebook: 'bg-blue-100 text-blue-700',
  linkedin: 'bg-sky-100 text-sky-700',
  twitter: 'bg-slate-100 text-slate-700',
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  archived: 'bg-orange-100 text-orange-700',
}

export function CampaignCard({ campaign, creativeCount = 0 }: CampaignCardProps) {
  const date = new Date(campaign.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Link href={`/campaigns/${campaign.id}`} className="block group">
      <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 hover:shadow-sm transition-all">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-gray-900 group-hover:text-gray-700 line-clamp-2">
            {campaign.title}
          </h3>
          <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[campaign.status]}`}>
            {campaign.status}
          </span>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{campaign.brief}</p>

        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${platformColors[campaign.platform]}`}>
            {campaign.platform}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            {campaign.aspect_ratio}
          </span>
          <span className="ml-auto text-xs text-gray-400">
            {creativeCount} creative{creativeCount !== 1 ? 's' : ''}
          </span>
        </div>

        <p className="text-xs text-gray-400 mt-3">{date}</p>
      </div>
    </Link>
  )
}
