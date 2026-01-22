import { format } from 'date-fns';

/**
 * Format timestamp for display
 */
export const formatTimestamp = (date: Date): string => {
  return format(date, 'HH:mm');
};

/**
 * Generate unique ID for messages
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Validate message content
 */
export const isValidMessage = (content: string): boolean => {
  return content.trim().length > 0;
};

/**
 * Get stored messages from localStorage
 */
export const getStoredMessages = (): any[] => {
  try {
    const stored = localStorage.getItem('chat-messages');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

/**
 * Save messages to localStorage
 */
export const saveMessages = (messages: any[]): void => {
  try {
    localStorage.setItem('chat-messages', JSON.stringify(messages));
  } catch (error) {
    console.error('Failed to save messages:', error);
  }
};