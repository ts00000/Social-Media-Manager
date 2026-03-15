import { PredictionServiceClient } from '@google-cloud/aiplatform'
import type { AspectRatio } from '@/types'

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT_ID!
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION ?? 'us-central1'
const MODEL = 'imagegeneration@006'

interface ImagenRequest {
  prompt: string
  negativePrompt?: string
  aspectRatio: AspectRatio
  sampleCount: 1
}

export async function generateImage(request: ImagenRequest): Promise<string> {
  const client = new PredictionServiceClient({
    apiEndpoint: `${LOCATION}-aiplatform.googleapis.com`,
  })

  const endpoint = `projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${MODEL}`

  const aspectRatioMap: Record<AspectRatio, string> = {
    '1:1': '1:1',
    '4:5': '4:5',
    '16:9': '16:9',
    '9:16': '9:16',
  }

  const instances = [
    {
      structValue: {
        fields: {
          prompt: { stringValue: request.prompt },
        },
      },
    },
  ]

  const parameters = {
    structValue: {
      fields: {
        sampleCount: { numberValue: request.sampleCount },
        aspectRatio: { stringValue: aspectRatioMap[request.aspectRatio] },
        ...(request.negativePrompt
          ? { negativePrompt: { stringValue: request.negativePrompt } }
          : {}),
      },
    },
  }

  const [response] = await client.predict({
    endpoint,
    instances,
    parameters,
  })

  const prediction = response.predictions?.[0]
  if (!prediction) {
    throw new Error('No prediction returned from Imagen 3')
  }

  const bytesBase64Encoded =
    prediction.structValue?.fields?.bytesBase64Encoded?.stringValue

  if (!bytesBase64Encoded) {
    throw new Error('No image data in Imagen 3 response')
  }

  return bytesBase64Encoded
}
