'use client'

import { useState } from 'react'
import type { Campaign } from '@/types'
import { CampaignCard } from './CampaignCard'
import { CampaignForm } from './CampaignForm'
import { Button } from '@/components/ui/Button'

interface CampaignListProps {
  campaigns: Campaign[]
}

export function CampaignList({ campaigns: initialCampaigns }: CampaignListProps) {
  const [campaigns] = useState(initialCampaigns)
  const [showForm, setShowForm] = useState(false)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">
          {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''}
        </p>
        <Button onClick={() => setShowForm(true)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Campaign
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
          <svg className="mx-auto w-12 h-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p className="text-gray-500 mb-2">No campaigns yet</p>
          <p className="text-sm text-gray-400">Create your first campaign to start generating creatives</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}>Create campaign</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}

      {showForm && <CampaignForm onClose={() => setShowForm(false)} />}
    </div>
  )
}
