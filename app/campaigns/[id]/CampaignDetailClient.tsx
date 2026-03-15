'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { CampaignWithCreatives, Creative } from '@/types'
import { GenerateButton } from '@/components/creatives/GenerateButton'
import { CreativeGallery } from '@/components/creatives/CreativeGallery'

interface CampaignDetailClientProps {
  campaign: CampaignWithCreatives
}

const platformColors: Record<string, string> = {
  instagram: 'bg-pink-100 text-pink-700',
  facebook: 'bg-blue-100 text-blue-700',
  linkedin: 'bg-sky-100 text-sky-700',
  twitter: 'bg-slate-100 text-slate-700',
}

export function CampaignDetailClient({ campaign: initialCampaign }: CampaignDetailClientProps) {
  const [creatives, setCreatives] = useState<Creative[]>(initialCampaign.creatives)
  const [brief, setBrief] = useState(initialCampaign.brief)
  const [editingBrief, setEditingBrief] = useState(false)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const hasGenerating = creatives.some((c) => c.status === 'generating')

  const pollCreatives = useCallback(async () => {
    try {
      const res = await fetch(`/api/campaigns/${initialCampaign.id}`)
      if (!res.ok) return
      const data = await res.json()
      setCreatives(data.creatives ?? [])
    } catch {
      // ignore polling errors
    }
  }, [initialCampaign.id])

  useEffect(() => {
    if (hasGenerating) {
      pollingRef.current = setInterval(pollCreatives, 3000)
    } else {
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
        pollingRef.current = null
      }
    }
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
    }
  }, [hasGenerating, pollCreatives])

  function handleGenerated(newCreatives: Creative[]) {
    setCreatives((prev) => [...prev, ...newCreatives])
  }

  function handleCreativeUpdate(updated: Creative) {
    setCreatives((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  async function saveBrief() {
    await fetch(`/api/campaigns/${initialCampaign.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief }),
    })
    setEditingBrief(false)
  }

  return (
    <>
      {/* Left sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col p-6 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">{initialCampaign.title}</h2>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${platformColors[initialCampaign.platform]}`}>
              {initialCampaign.platform}
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
              {initialCampaign.aspect_ratio}
            </span>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Brief</label>
            {!editingBrief && (
              <button
                onClick={() => setEditingBrief(true)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Edit
              </button>
            )}
          </div>
          {editingBrief ? (
            <div className="space-y-2">
              <textarea
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={saveBrief}
                  className="text-xs font-medium text-gray-900 hover:text-gray-700"
                >
                  Save
                </button>
                <button
                  onClick={() => { setBrief(initialCampaign.brief); setEditingBrief(false) }}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-600 leading-relaxed">{brief}</p>
          )}
        </div>

        <div className="mt-auto">
          <div className="mb-3">
            <p className="text-xs text-gray-400 mb-1">
              {creatives.length} creative{creatives.length !== 1 ? 's' : ''}
              {hasGenerating && ' · generating...'}
            </p>
          </div>
          <GenerateButton campaignId={initialCampaign.id} onGenerated={handleGenerated} />
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-8">
        <CreativeGallery creatives={creatives} onCreativeUpdate={handleCreativeUpdate} />
      </main>
    </>
  )
}
