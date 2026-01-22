import React from 'react';
import { formatTimestamp } from '../utils';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  return (
    <div className={`message-wrapper ${isUser ? 'user' : 'assistant'}`}>
      <div className={`message-bubble ${isUser ? 'user' : 'assistant'} ${isError ? 'error' : ''}`}>
        <div className="message-content">{message.content}</div>
        <div className="message-time">{formatTimestamp(message.timestamp)}</div>
      </div>
    </div>
  );
};