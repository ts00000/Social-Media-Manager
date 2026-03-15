'use client'

import Image from 'next/image'
import type { BrandAsset } from '@/types'
import { Button } from '@/components/ui/Button'

interface AssetCardProps {
  asset: BrandAsset
  onDelete: (id: string) => void
  deleting?: boolean
}

export function AssetCard({ asset, onDelete, deleting }: AssetCardProps) {
  return (
    <div className="relative group bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
        <Image
          src={asset.public_url}
          alt={asset.name}
          width={200}
          height={200}
          className="object-contain w-full h-full"
          unoptimized
        />
      </div>
      <div className="p-2">
        <p className="text-xs font-medium text-gray-700 truncate">{asset.name}</p>
        {asset.metadata && Object.keys(asset.metadata).length > 0 && (
          <p className="text-xs text-gray-400 truncate mt-0.5">
            {Object.values(asset.metadata).join(' · ')}
          </p>
        )}
      </div>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(asset.id)}
          disabled={deleting}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
