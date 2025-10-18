'use client'

import { useChat } from '@ai-sdk/react'
import { useState } from 'react'
import { MyUIMessage } from './types'
import { DefaultChatTransport } from 'ai'

export default function Chat() {
  const [input, setInput] = useState('')

  const { messages, sendMessage } = useChat<MyUIMessage>({
    transport: new DefaultChatTransport({
      api: '/api/stream-custom-data',
    }),
    onData: (dataPart) => {
      // Handle transient notifications
      if (dataPart.type === 'data-notification') {
        console.log('Notification:', dataPart.data.message)
      }
      // Handle weather data
      if (dataPart.type === 'data-weather') {
        console.log('Weather Data:', dataPart.data)
      }
      // Handle source URLs
      if (dataPart.type === 'data-source-url') {
        console.log('Source URL:', {
          sourceId: dataPart.data.sourceId,
          url: dataPart.data.url,
          title: dataPart.data.title,
        })
      }
      // Handle activity data
      if (dataPart.type === 'data-activity') {
        console.log('Activity:', {
          type: dataPart.data.type,
          status: dataPart.data.status,
          message: dataPart.data.message,
          timestamp: dataPart.data.timestamp,
          completedSteps: dataPart.data.completedSteps,
          tokenUsed: dataPart.data.tokenUsed,
        })
      }
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage({ text: input })
    setInput('')
  }

  return (
    <>
      {messages?.map((message) => (
        <div key={message.id}>
          {message.role === 'user' ? 'User: ' : 'AI: '}

          {/* Render weather data */}
          {message.parts
            .filter((part) => part.type === 'data-weather')
            .map((part, index) => (
              <span key={index} className='weather-update'>
                {part.data.status === 'loading' ? (
                  <>Getting weather for {part.data.city}...</>
                ) : (
                  <>
                    Weather in {part.data.city}: {part.data.weather}
                  </>
                )}
              </span>
            ))}

          {/* Render text content */}
          {message.parts
            .filter((part) => part.type === 'text')
            .map((part, index) => (
              <div key={index}>{part.text}</div>
            ))}
        </div>
      ))}

      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Ask about the weather...'
        />
        <button type='submit'>Send</button>
      </form>
    </>
  )
}
