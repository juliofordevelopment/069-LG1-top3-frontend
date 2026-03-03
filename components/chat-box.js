import styles from '../styles/chat-box.module.css'
import { useState, useRef, useEffect } from 'react'

export default function ChatBox() {
  // State: the list of messages in the conversation
  // Each message is an object: { role: 'user' or 'assistant', content: 'the text' }
  const [messages, setMessages] = useState([])

  // State: what the user is currently typing
  const [input, setInput] = useState('')

  // State: whether we're waiting for the AI to respond
  const [isLoading, setIsLoading] = useState(false)

  // Ref to auto-scroll to the bottom of the chat
  const messagesEndRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])


  // --------------------------------------------------------
  // Send a message to the backend
  // --------------------------------------------------------
  async function sendMessage() {
    if (input.trim() === '' || isLoading) return

    const userMessage = input.trim()
    setInput('')  // Clear the input field

    // Add the user's message to the chat immediately
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])

    setIsLoading(true)

    try {
      // Call our backend's /chat endpoint
      const res = await fetch(process.env.NEXT_PUBLIC_API_URL + '/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: userMessage,
          thread_id: 'web-user-1'
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (res.ok) {
        const data = await res.json()
        // Add the AI's response to the chat
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Could not connect to the server. Is the backend running?' }])
    }

    setIsLoading(false)
  }


  // --------------------------------------------------------
  // Handle keyboard events
  // --------------------------------------------------------
  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      sendMessage()
    }
  }


  // --------------------------------------------------------
  // Render the chat interface
  // --------------------------------------------------------
  return (
    <div className={styles.container}>

      {/* Messages area */}
      <div className={styles.messagesArea}>
        {messages.length === 0 && (
          <div className={styles.emptyState}>
            Ask me anything! Try:
            <ul>
              <li>&quot;What were our Q4 sales?&quot;</li>
              <li>&quot;Draft an email to the engineering team&quot;</li>
              <li>&quot;Create a summary report of Q4 performance&quot;</li>
            </ul>
          </div>
        )}

        {/* Display each message */}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`${styles.message} ${msg.role === 'user' ? styles.userMessage : styles.assistantMessage}`}
          >
            <div className={styles.messageRole}>
              {msg.role === 'user' ? 'You' : 'AI Assistant'}
            </div>
            <div className={styles.messageContent}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className={`${styles.message} ${styles.assistantMessage}`}>
            <div className={styles.messageRole}>AI Assistant</div>
            <div className={styles.messageContent}>Thinking...</div>
          </div>
        )}

        {/* Invisible element to scroll to */}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className={styles.inputArea}>
        <input
          className={styles.chatInput}
          placeholder="Type your request..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <button
          className={styles.sendButton}
          onClick={sendMessage}
          disabled={isLoading || input.trim() === ''}
        >
          Send
        </button>
      </div>

    </div>
  )
}
