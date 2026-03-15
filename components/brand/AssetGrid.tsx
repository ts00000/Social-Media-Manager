'use client'

import { useState } from 'react'
import type { BrandAsset, AssetType } from '@/types'
import { AssetCard } from './AssetCard'
import { AssetUploader } from './AssetUploader'
import { Button } from '@/components/ui/Button'

interface AssetGridProps {
  type: AssetType
  title: string
  assets: BrandAsset[]
  onUpload: (asset: BrandAsset) => void
  onDelete: (id: string) => void
}

export function AssetGrid({ type, title, assets, onUpload, onDelete }: AssetGridProps) {
  const [showUploader, setShowUploader] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/assets/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to delete')
      }
      onDelete(id)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Failed to delete asset')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
        <Button variant="secondary" size="sm" onClick={() => setShowUploader(true)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Upload
        </Button>
      </div>

      {assets.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-lg py-8 text-center">
          <p className="text-sm text-gray-400">No {title.toLowerCase()} uploaded yet</p>
          <button
            onClick={() => setShowUploader(true)}
            className="mt-2 text-sm text-gray-600 hover:text-gray-900 underline underline-offset-2"
          >
            Upload your first one
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onDelete={handleDelete}
              deleting={deletingId === asset.id}
            />
          ))}
        </div>
      )}

      {showUploader && (
        <AssetUploader
          type={type}
          onClose={() => setShowUploader(false)}
          onUploaded={(asset) => {
            onUpload(asset)
            setShowUploader(false)
          }}
        />
      )}
    </div>
  )
}
