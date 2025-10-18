import { UIMessage } from 'ai'

// Define your custom message type with data part schemas
export type MyUIMessage = UIMessage<
  never, // metadata type
  {
    weather: {
      city: string
      weather?: string
      status: 'loading' | 'success'
    }
    'source-url': {
      sourceId: string
      url: string
      title?: string
    }
    notification: {
      message: string
      level: 'info' | 'warning' | 'error'
    }
    activity: {
      type: 'research' | 'analysis' | 'generation' | 'validation' | 'completion'
      status: 'started' | 'in-progress' | 'completed' | 'error'
      message: string
      timestamp: number
      completedSteps: number
      tokenUsed: number
    }
  } // data parts type
>
