import { mainModel } from '@/app/ai/model'
import { MyUIMessage } from '@/app/stream-custom-data/types'
import { createActivityTracker } from '@/utils/activity-tracker'
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  convertToModelMessages,
} from 'ai'

export async function POST(req: Request) {
  const { messages } = await req.json()

  const stream = createUIMessageStream<MyUIMessage>({
    execute: ({ writer }) => {
      // Initialize research state
      const researchState = { completedSteps: 0, tokenUsed: 0 }
      const tracker = createActivityTracker(writer, researchState)

      // 1. Send initial notification
      tracker.notify('Processing your request...', 'info')

      // 2. Add research activity
      const researchId = 'research-main'
      tracker.add('research', 'started', 'Analyzing user query', researchId)

      // 3. Add source reference
      tracker.addSource('source-1', 'https://example.com', 'Example Source')

      // 4. Add weather data with loading state
      const weatherId = 'weather-1'
      tracker.add(
        'analysis',
        'started',
        'Getting weather for San Francisco',
        weatherId,
      )

      writer.write({
        type: 'data-weather',
        id: 'weather-1',
        data: { city: 'San Francisco', status: 'loading' },
      })

      const result = streamText({
        model: mainModel,
        messages: convertToModelMessages(messages),
        onFinish() {
          // Update research state
          researchState.completedSteps = 2
          researchState.tokenUsed = 150

          // 5. Update weather data (reconciliation)
          writer.write({
            type: 'data-weather',
            id: 'weather-1', // Same ID = update existing part
            data: {
              city: 'San Francisco',
              weather: 'sunny',
              status: 'success',
            },
          })

          // 6. Update activities
          tracker.update(
            weatherId,
            'completed',
            'Weather data retrieved successfully',
          )
          tracker.update(
            researchId,
            'completed',
            'User query analysis complete',
          )

          // 7. Send completion notification
          tracker.notify('Request completed', 'info')
        },
      })

      writer.merge(result.toUIMessageStream())
    },
  })

  return createUIMessageStreamResponse({ stream })
}
