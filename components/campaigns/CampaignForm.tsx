'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Platform, AspectRatio } from '@/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface CampaignFormProps {
  onClose: () => void
}

const platforms: { value: Platform; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter' },
]

const aspectRatios: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: '1:1 — Square' },
  { value: '4:5', label: '4:5 — Portrait' },
  { value: '16:9', label: '16:9 — Landscape' },
  { value: '9:16', label: '9:16 — Stories' },
]

export function CampaignForm({ onClose }: CampaignFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [brief, setBrief] = useState('')
  const [platform, setPlatform] = useState<Platform>('instagram')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, brief, platform, aspect_ratio: aspectRatio }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to create campaign')
      }
      const campaign = await res.json()
      onClose()
      router.push(`/campaigns/${campaign.id}`)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Failed to create campaign')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="New Campaign" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Campaign title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Q2 Product Launch"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Campaign brief</label>
          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            required
            rows={4}
            placeholder="Describe the creative direction, key message, audience, and visual style..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
          <div className="grid grid-cols-4 gap-2">
            {platforms.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPlatform(p.value)}
                className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                  platform === p.value
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Aspect ratio</label>
          <div className="grid grid-cols-2 gap-2">
            {aspectRatios.map((ar) => (
              <button
                key={ar.value}
                type="button"
                onClick={() => setAspectRatio(ar.value)}
                className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                  aspectRatio === ar.value
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                }`}
              >
                {ar.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={submitting || !title || !brief}>
            {submitting ? 'Creating...' : 'Create campaign'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
