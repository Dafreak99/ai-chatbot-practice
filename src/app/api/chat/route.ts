import { mainModel } from '@/app/ai/model'
import { MyUIMessage } from '@/app/types'
import { convertToModelMessages, streamText } from 'ai'

// Allow streaming responses up to 30 seconds
export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: MyUIMessage[] } = await req.json()

  console.log('messages', JSON.stringify(messages, null, 2))
  console.log(
    'convertToModelMessages',
    JSON.stringify(convertToModelMessages(messages), null, 2),
  )

  const result = streamText({
    model: mainModel,
    system: 'You are a helpful assistant.',
    messages: convertToModelMessages(messages),
  })

  //   return result.toUIMessageStreamResponse()

  return result.toUIMessageStreamResponse({
    messageMetadata: ({ part }) => {
      if (part.type === 'start') {
        return {
          createdAt: Date.now(),
          model: 'gemini',
        }
      }

      if (part.type === 'finish') {
        return {
          totalTokens: part.totalUsage.totalTokens,
        }
      }
    },
    // sendReasoning: true,
    // sendSources: true,
  })
}
