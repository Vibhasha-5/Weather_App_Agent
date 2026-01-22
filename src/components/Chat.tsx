import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useChat } from '../hooks/useChat';
import React from 'react';
// ...existing code...
export const Chat = () => {
  const { messages, isLoading, error, sendMessage, clearMessages } = useChat();

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>Weather Agent Chat</h1>
        {messages.length > 0 && (
          <button onClick={clearMessages} className="clear-button">
            Clear Chat
          </button>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
        </div>
      )}

      <MessageList messages={messages} isLoading={isLoading} />
      <MessageInput onSend={sendMessage} disabled={isLoading} />
    </div>
  );
};