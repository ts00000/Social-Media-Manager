import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { generateCopy } from '@/lib/claude/client'
import { generateImage } from '@/lib/imagen/client'
import { buildCopyPrompt } from '@/lib/prompts/buildCopyPrompt'
import { buildImagenPrompt, negativePrompt } from '@/lib/prompts/buildImagenPrompt'
import { randomUUID } from 'crypto'
import type { Creative } from '@/types'

export async function POST(request: Request) {
  const supabase = createClient()
  const serviceSupabase = createServiceClient()

  let body: { campaign_id: string; count?: number }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { campaign_id, count = 4 } = body

  if (!campaign_id) {
    return NextResponse.json({ error: 'campaign_id is required' }, { status: 400 })
  }

  // Fetch campaign
  const { data: campaign, error: campaignError } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', campaign_id)
    .single()

  if (campaignError || !campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  // Fetch brand
  const { data: brand, error: brandError } = await supabase
    .from('brand')
    .select('*')
    .single()

  if (brandError || !brand) {
    return NextResponse.json({ error: 'Brand not found' }, { status: 404 })
  }

  // Fetch brand assets
  const { data: assets } = await supabase
    .from('brand_assets')
    .select('*')

  // Insert placeholder creative rows with status 'generating'
  const placeholders = Array.from({ length: count }, () => ({
    campaign_id,
    imagen_prompt: '',
    status: 'generating' as const,
    generation_params: {
      aspect_ratio: campaign.aspect_ratio,
      platform: campaign.platform,
    },
  }))

  const { data: insertedCreatives, error: insertError } = await supabase
    .from('creatives')
    .insert(placeholders)
    .select()

  if (insertError || !insertedCreatives) {
    return NextResponse.json({ error: insertError?.message ?? 'Failed to create creatives' }, { status: 500 })
  }

  // Fire off generation in background (non-blocking response)
  const generateAll = async () => {
    await Promise.allSettled(
      insertedCreatives.map(async (creative: Creative) => {
        try {
          // Step 1: Generate copy via Claude
          const copyPrompt = buildCopyPrompt({
            brand,
            brief: campaign.brief,
            platform: campaign.platform,
            aspectRatio: campaign.aspect_ratio,
          })

          const copy = await generateCopy(copyPrompt)

          // Step 2: Build Imagen prompt
          const imagenPrompt = buildImagenPrompt({
            brand,
            assets: assets ?? [],
            brief: campaign.brief,
            headline: copy.headline,
            platform: campaign.platform,
            aspectRatio: campaign.aspect_ratio,
          })

          // Step 3: Generate image via Imagen 3
          const base64Image = await generateImage({
            prompt: imagenPrompt,
            negativePrompt,
            aspectRatio: campaign.aspect_ratio,
            sampleCount: 1,
          })

          // Step 4: Upload to Supabase Storage
          const imageUuid = randomUUID()
          const storagePath = `${campaign_id}/${imageUuid}.png`
          const imageBuffer = Buffer.from(base64Image, 'base64')

          const { error: uploadError } = await serviceSupabase.storage
            .from('generated-creatives')
            .upload(storagePath, imageBuffer, {
              contentType: 'image/png',
              upsert: false,
            })

          if (uploadError) throw uploadError

          // Step 5: Generate signed URL
          const { data: signedUrlData } = await serviceSupabase.storage
            .from('generated-creatives')
            .createSignedUrl(storagePath, 60 * 60 * 24 * 365)

          // Step 6: Update creative row
          await supabase
            .from('creatives')
            .update({
              headline: copy.headline,
              body_copy: copy.body_copy,
              cta: copy.cta,
              imagen_prompt: imagenPrompt,
              storage_path: storagePath,
              public_url: signedUrlData?.signedUrl ?? null,
              status: 'ready',
              updated_at: new Date().toISOString(),
            })
            .eq('id', creative.id)
        } catch (err) {
          console.error(`Failed to generate creative ${creative.id}:`, err)
          await supabase
            .from('creatives')
            .update({ status: 'failed', updated_at: new Date().toISOString() })
            .eq('id', creative.id)
        }
      })
    )
  }

  // Don't await — fire and forget
  generateAll()

  return NextResponse.json(insertedCreatives, { status: 202 })
}
