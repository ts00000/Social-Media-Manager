export interface Brand {
  id: string
  name: string
  website_url: string | null
  primary_color: string
  secondary_color: string
  accent_color: string
  primary_font: string
  secondary_font: string | null
  brand_voice: string | null
  messaging_pillars: string | null
  created_at: string
  updated_at: string
}

export type AssetType = 'logo' | 'font' | 'headshot' | 'reference_post'

export interface BrandAsset {
  id: string
  type: AssetType
  name: string
  storage_path: string
  public_url: string
  metadata: Record<string, string>
  created_at: string
}

export type Platform = 'instagram' | 'facebook' | 'linkedin' | 'twitter'
export type AspectRatio = '1:1' | '4:5' | '16:9' | '9:16'
export type CampaignStatus = 'draft' | 'active' | 'archived'

export interface Campaign {
  id: string
  title: string
  brief: string
  platform: Platform
  aspect_ratio: AspectRatio
  status: CampaignStatus
  created_at: string
  updated_at: string
}

export type CreativeStatus = 'generating' | 'ready' | 'failed'

export interface Creative {
  id: string
  campaign_id: string
  headline: string | null
  body_copy: string | null
  cta: string | null
  imagen_prompt: string
  storage_path: string | null
  public_url: string | null
  status: CreativeStatus
  generation_params: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface CampaignWithCreatives extends Campaign {
  creatives: Creative[]
}

export interface GenerateCopyResult {
  headline: string
  body_copy: string
  cta: string
}

export type ExportFormat = 'png' | 'pdf'
