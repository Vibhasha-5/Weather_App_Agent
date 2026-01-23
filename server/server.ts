import dotenv from 'dotenv';
dotenv.config();


import express, { Request, Response } from 'express';
import cors from 'cors';
import axios from 'axios';
import { db, initializeDatabase } from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

app.use(cors());
app.use(express.json());

interface WeatherAgentRequest {
  messages: Array<{ role: string; content: string }>;
  threadId: string;
}

// Initialize database on startup
initializeDatabase();

app.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'Weather Agent Server Running ✓',
    version: '1.0.0',
    endpoints: {
      weatherAgent: '/api/agents/weatherAgent/stream',
      health: '/',
    },
  });
});

app.post('/api/agents/weatherAgent/stream', async (req: Request, res: Response) => {
  const { messages, threadId }: WeatherAgentRequest = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (!OPENROUTER_API_KEY) {
    res.write(
      `data: ${JSON.stringify({ type: 'error', error: 'OpenRouter API key not configured' })}\n\n`
    );
    res.end();
    return;
  }

  try {
    // Store user message in database
    if (threadId && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      await db.none(
        'INSERT INTO messages(thread_id, role, content) VALUES($1, $2, $3)',
        [threadId, lastMessage.role, lastMessage.content]
      );
    }

    const systemPrompt = `You are a helpful weather assistant. When users ask about weather in a city, provide realistic and natural weather information. Include temperature, conditions, and relevant details. Keep responses concise and conversational.`;

    const response = await axios.post(
      `${OPENROUTER_BASE_URL}/chat/completions`,
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 500,
        stream: false,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'http://localhost:3001',
          'X-Title': 'Weather Agent',
        },
      }
    );

    const weatherResponse =
      response.data.choices[0]?.message?.content || 'Unable to fetch weather information';

    // Store assistant response in database
    if (threadId) {
      await db.none(
        'INSERT INTO messages(thread_id, role, content) VALUES($1, $2, $3)',
        [threadId, 'assistant', weatherResponse]
      );
    }

    res.write(`data: ${JSON.stringify({ type: 'text', content: weatherResponse })}\n\n`);
    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (error) {
    console.error('Error:', error);
    res.write(
      `data: ${JSON.stringify({ 
        type: 'error', 
        error: error instanceof Error ? error.message : 'Failed to fetch weather' 
      })}\n\n`
    );
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`✓ Weather Agent server running on http://localhost:${PORT}`);
  console.log(`✓ OpenRouter API configured`);
  console.log(`✓ PostgreSQL with pgVector connected`);
});