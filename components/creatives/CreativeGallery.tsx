'use client'

import { useState } from 'react'
import type { Creative } from '@/types'
import { CreativeCard } from './CreativeCard'
import { CreativeEditor } from './CreativeEditor'

interface CreativeGalleryProps {
  creatives: Creative[]
  onCreativeUpdate: (updated: Creative) => void
}

export function CreativeGallery({ creatives, onCreativeUpdate }: CreativeGalleryProps) {
  const [selectedCreative, setSelectedCreative] = useState<Creative | null>(null)

  if (creatives.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center py-20">
          <svg className="mx-auto w-16 h-16 text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-400 font-medium">No creatives yet</p>
          <p className="text-sm text-gray-300 mt-1">Click Generate Ideas to create social media creatives</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        {creatives.map((creative) => (
          <CreativeCard
            key={creative.id}
            creative={creative}
            onClick={() => {
              if (creative.status === 'ready') setSelectedCreative(creative)
            }}
          />
        ))}
      </div>

      {selectedCreative && (
        <CreativeEditor
          creative={selectedCreative}
          onClose={() => setSelectedCreative(null)}
          onUpdate={(updated) => {
            onCreativeUpdate(updated)
            setSelectedCreative(updated)
          }}
        />
      )}
    </>
  )
}
