'use client'

import { useState } from 'react'
import type { Creative } from '@/types'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'

interface GenerateButtonProps {
  campaignId: string
  onGenerated: (creatives: Creative[]) => void
}

export function GenerateButton({ campaignId, onGenerated }: GenerateButtonProps) {
  const [generating, setGenerating] = useState(false)

  async function handleGenerate() {
    setGenerating(true)
    try {
      const res = await fetch('/api/creatives/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaign_id: campaignId, count: 4 }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to start generation')
      }
      const creatives = await res.json()
      onGenerated(creatives)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <Button onClick={handleGenerate} disabled={generating} className="w-full">
      {generating ? (
        <>
          <Spinner size="sm" />
          Generating...
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Generate Ideas
        </>
      )}
    </Button>
  )
}
