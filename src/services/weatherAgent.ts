import type { WeatherAgentRequest, StreamChunk } from '../types';
import { API_BASE_URL } from '../config/api';

const API_ENDPOINT = `${API_BASE_URL}/api/agents/weatherAgent/stream`;

export async function* streamWeatherAgent(
  userMessage: string,
  threadId: string
): AsyncGenerator<string, void, unknown> {
  const requestBody: WeatherAgentRequest = {
    messages: [
      {
        role: 'user',
        content: userMessage,
      },
    ],
    runId: 'weatherAgent',
    maxRetries: 2,
    maxSteps: 5,
    temperature: 0.5,
    topP: 1,
    runtimeContext: {},
    threadId: threadId,
    resourceId: 'weatherAgent',
  };

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

if (!response.ok) {
  const text = await response.text();
  throw new Error(`API Error ${response.status}: ${text}`);
}
    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;

        if (line.startsWith('data: ')) {
          const data = line.slice(6);

          try {
            const parsed: StreamChunk = JSON.parse(data);
            if (parsed.type === 'text' && parsed.content) {
              yield parsed.content;
            } else if (parsed.type === 'error') {
              throw new Error(parsed.error);
            }
          } catch (e) {
            if (data && data !== '[DONE]') {
              yield data;
            }
          }
        }
      }
    }
  } catch (error) {
    throw new Error(
      `Failed to connect to weather agent: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`
    );
  }
}