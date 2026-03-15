import Anthropic from '@anthropic-ai/sdk'
import type { GenerateCopyResult } from '@/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function generateCopy(prompt: {
  systemPrompt: string
  userPrompt: string
}): Promise<GenerateCopyResult> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: prompt.userPrompt,
      },
    ],
    system: prompt.systemPrompt,
  })

  const textContent = message.content.find((block) => block.type === 'text')
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text content in Claude response')
  }

  const raw = textContent.text.trim()
  // Strip markdown code fences if present
  const jsonStr = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')

  const parsed = JSON.parse(jsonStr) as { headline: string; body_copy: string; cta: string }

  return {
    headline: parsed.headline ?? '',
    body_copy: parsed.body_copy ?? '',
    cta: parsed.cta ?? '',
  }
}
