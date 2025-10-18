'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { Loader, Trash } from 'lucide-react'
import { useState } from 'react'
import { MyUIMessage } from './types'

export default function Page() {
  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
    error,
    regenerate,
  } = useChat<MyUIMessage>({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    experimental_throttle: 50, // Throttling UI Updates,
    onFinish: ({ message, messages, isAbort, isDisconnect, isError }) => {
      // use information to e.g. update other UI states
    },
    onError: (error) => {
      if (error == null) {
        return 'unknown error'
      }

      if (typeof error === 'string') {
        return error
      }

      if (error instanceof Error) {
        return error.message
      }

      return JSON.stringify(error)
    },
    onData: (data) => {
      console.log('Received data part from server:', data)
    },
  })
  const [input, setInput] = useState('')

  const handleDelete = (id: string) => {
    setMessages(messages.filter((message) => message.id !== id))
  }

  return (
    <>
      {messages.map((message) => (
        <div key={message.id}>
          {message.role === 'user' ? 'User: ' : 'AI: '}
          {message.metadata?.createdAt &&
            new Date(message.metadata.createdAt).toLocaleTimeString()}
          {/* Render message content */}
          {message.parts.map((part, index) =>
            part.type === 'text' ? <span key={index}>{part.text}</span> : null,
          )}
          {message.metadata?.totalTokens && (
            <span>{message.metadata.totalTokens} tokens</span>
          )}
          <button onClick={() => handleDelete(message.id)}>
            <Trash />
          </button>
        </div>
      ))}

      <div>
        {status === 'submitted' && <Loader className='animate-spin mr-1' />}
        <button
          type='button'
          onClick={() => stop()}
          disabled={!(status === 'streaming' || status === 'submitted')}
        >
          Stop
        </button>
      </div>

      {error && (
        <>
          <div>An error occurred.</div>
          <button type='button' onClick={() => regenerate()}>
            Retry
          </button>
        </>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (input.trim()) {
            sendMessage({ text: input })
            setInput('')
          }
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={status !== 'ready'}
          placeholder='Say something...'
        />
        <button type='submit' disabled={status !== 'ready'}>
          Submit
        </button>
      </form>
    </>
  )
}
