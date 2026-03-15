'use client'

import { useState } from 'react'
import type { Brand, BrandAsset } from '@/types'
import { BrandForm } from '@/components/brand/BrandForm'
import { AssetGrid } from '@/components/brand/AssetGrid'

interface BrandPageClientProps {
  initialBrand: Brand
  initialAssets: BrandAsset[]
}

export function BrandPageClient({ initialBrand, initialAssets }: BrandPageClientProps) {
  const [brand, setBrand] = useState(initialBrand)
  const [assets, setAssets] = useState(initialAssets)

  function handleAssetUpload(asset: BrandAsset) {
    setAssets((prev) => [asset, ...prev])
  }

  function handleAssetDelete(id: string) {
    setAssets((prev) => prev.filter((a) => a.id !== id))
  }

  const logoAssets = assets.filter((a) => a.type === 'logo')
  const headshotAssets = assets.filter((a) => a.type === 'headshot')
  const referencePostAssets = assets.filter((a) => a.type === 'reference_post')

  return (
    <div className="grid grid-cols-2 gap-8 max-w-7xl">
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Brand Identity</h2>
          <BrandForm brand={brand} onSave={setBrand} />
        </div>
      </div>

      <div className="space-y-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <AssetGrid
            type="logo"
            title="Logos"
            assets={logoAssets}
            onUpload={handleAssetUpload}
            onDelete={handleAssetDelete}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <AssetGrid
            type="headshot"
            title="Headshots"
            assets={headshotAssets}
            onUpload={handleAssetUpload}
            onDelete={handleAssetDelete}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <AssetGrid
            type="reference_post"
            title="Reference Posts"
            assets={referencePostAssets}
            onUpload={handleAssetUpload}
            onDelete={handleAssetDelete}
          />
        </div>
      </div>
    </div>
  )
}
