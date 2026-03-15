import type { Brand, BrandAsset, AspectRatio, Platform } from '@/types'

interface BuildImagenPromptInput {
  brand: Brand
  assets: BrandAsset[]
  brief: string
  headline: string
  platform: Platform
  aspectRatio: AspectRatio
}

export function buildImagenPrompt(input: BuildImagenPromptInput): string {
  const { brand, brief, headline, aspectRatio } = input

  const voiceSnippet = brand.brand_voice
    ? brand.brand_voice.slice(0, 100)
    : 'clean, professional, modern'

  const lines = [
    `A professional social media creative for ${brand.name}.`,
    `Visual style: editorial, high-quality photography or illustration`,
    `Brand colours: primary ${brand.primary_color}, secondary ${brand.secondary_color}, accent ${brand.accent_color}`,
    `Tone: ${voiceSnippet}`,
    '',
    `Scene: ${brief}`,
    `Headline text on image: "${headline}"`,
    '',
    'Do not include: explicit faces unless required. Style: clean, modern, editorial. No watermarks. No borders.',
    `Aspect ratio: ${aspectRatio}`,
  ]

  return lines.join('\n')
}

export const negativePrompt =
  'watermark, border, frame, low quality, blurry, pixelated, oversaturated, text errors, spelling mistakes, ugly typography'
