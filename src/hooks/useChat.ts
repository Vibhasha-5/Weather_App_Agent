import { useState, useCallback, useEffect, useRef } from 'react';
import { streamWeatherAgent } from '../services/weatherAgent';
import { generateId, getStoredMessages, saveMessages, isValidMessage } from '../utils';
import type { Message, ChatState } from '../types';

// Extend the ImportMeta interface to include env
interface ImportMeta {
  env: {
    VITE_COLLEGE_ROLL_NUMBER: string;
  };
}

export const useChat = () => {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    error: null,
  });

  const threadId = useRef<string>(
    import.meta.env.VITE_COLLEGE_ROLL_NUMBER || 'demo-thread'
  );

  // Load messages from localStorage on mount
  useEffect(() => {
    const stored = getStoredMessages();
    if (stored.length > 0) {
      setState(prev => ({
        ...prev,
        messages: stored.map((msg) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })) as Message[],
      }));
    }
  }, []);

  // Save messages whenever they change
  useEffect(() => {
    if (state.messages.length > 0) {
      saveMessages(state.messages);
    }
  }, [state.messages]);

  /**
   * Send a message and handle streaming response
   */
  const sendMessage = useCallback(async (content: string) => {
    // Validate message content
    if (!isValidMessage(content)) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
      status: 'sent',
    };

    // Add user message
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    // Create assistant message placeholder
    const assistantMessageId = generateId();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      status: 'sending',
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, assistantMessage],
    }));

    try {
      // Stream the response
      const stream = await streamWeatherAgent(content.trim(), threadId.current);
      
      for await (const chunk of stream) {
        setState(prev => ({
          ...prev,
          messages: prev.messages.map(msg =>
            msg.id === assistantMessageId
              ? { ...msg, content: msg.content + chunk }
              : msg
          ),
        }));
      }

      // Mark as complete
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, status: 'sent' }
            : msg
        ),
        isLoading: false,
      }));

    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to get response';

      setState(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === assistantMessageId
            ? { 
                ...msg, 
                content: `Error: ${errorMessage}`,
                status: 'error' 
              }
            : msg
        ),
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  /**
   * Clear all messages
   */
  const clearMessages = useCallback(() => {
    setState({
      messages: [],
      isLoading: false,
      error: null,
    });
    localStorage.removeItem('chat-messages');
  }, []);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    sendMessage,
    clearMessages,
  };
};