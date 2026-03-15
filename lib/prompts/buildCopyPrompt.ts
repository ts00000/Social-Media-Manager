import type { Brand, Platform, AspectRatio } from '@/types'

interface BuildCopyPromptInput {
  brand: Brand
  brief: string
  platform: Platform
  aspectRatio: AspectRatio
}

interface CopyPrompt {
  systemPrompt: string
  userPrompt: string
}

export function buildCopyPrompt(input: BuildCopyPromptInput): CopyPrompt {
  const { brand, brief, platform, aspectRatio } = input

  const systemPrompt = `You are a social media copywriter for ${brand.name}.
Brand voice: ${brand.brand_voice ?? 'Professional and engaging'}
Key messages: ${brand.messaging_pillars ?? 'Quality, innovation, and customer focus'}
Platform: ${platform}

Write concise, on-brand copy. Return JSON only.`

  const userPrompt = `Campaign brief: ${brief}
Platform: ${platform}
Aspect ratio: ${aspectRatio}

Return JSON:
{
  "headline": string,
  "body_copy": string,
  "cta": string
}
Headline: max 8 words. Body: max 30 words. CTA: max 4 words.`

  return { systemPrompt, userPrompt }
}
