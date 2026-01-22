# Weather Agent Chat Interface

A responsive chat interface for interacting with a weather agent API, built with React, TypeScript, Vite, Express.js, PostgreSQL, and OpenRouter AI.

## Features

- Real-time weather chat interface with streaming responses
- OpenRouter AI integration for intelligent weather assistance
- PostgreSQL database with pgVector support for message storage
- Responsive UI with modern design
- Server-Sent Events (SSE) for real-time streaming
- Error handling and user-friendly error messages

## Requirements

- Node.js 18+ installed
- npm or yarn package manager
- PostgreSQL 15+ (or Docker)
- OpenRouter API key (free at https://openrouter.ai/keys)

## Installation

### Step 1: Clone/Download the project
cd weather_app_agent

### Step 2: Install frontend dependencies
npm install

### Step 3: Install backend dependencies
cd server
npm install
cd ..

### Step 4: Set up PostgreSQL with pgVector

**Option A: Using Docker (Recommended - Easiest)**
docker run --name weather-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=weather_db -p 5432:5432 -d pgvector/pgvector:pg15

-Wait 10 seconds for the container to start.

**Option B: Manual PostgreSQL Installation**

1. Install PostgreSQL 15 from https://www.postgresql.org/download/windows/
2. Install pgVector extension:
   - Download from: https://github.com/pgvector/pgvector/releases
   - Place in: `C:\Program Files\PostgreSQL\15\lib\`
   - Restart PostgreSQL service

3. Create database:
psql -U postgres -c "CREATE DATABASE weather_db;"
psql -U postgres -d weather_db -c "CREATE EXTENSION IF NOT EXISTS vector;"

### Step 5: Set up environment variables

Create `.env.local` file in the **server** folder:
# filepath: c:\weather_app_agent\server\.env.local
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=weather_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3001
Replace `sk-or-v1-your-api-key-here` with your actual OpenRouter API key from https://openrouter.ai/keys

## Running the Application

You need to run **two terminals** - one for backend and one for frontend.

### Terminal 1: Start the Backend Server
cd server
npm run dev

Backend will run on `http://localhost:3001`

You should see:
✓ Weather Agent server running on http://localhost:3001
✓ OpenRouter API configured
✓ PostgreSQL with pgVector connected
✓ Database initialized successfully

### Terminal 2: Start the Frontend Development Server
npm run dev

Frontend will run on `http://localhost:5173`

You should see:
VITE v7.3.1  ready in XXX ms

➜  Local:   http://localhost:5173/

### Open in Browser

Navigate to `http://localhost:5173` and start chatting!

## 🛠 Technology Stack

### Frontend
- **Framework**: React 19.2.3
- **Language**: TypeScript 5.0+
- **Build Tool**: Vite 7.3.1
- **Styling**: CSS3 (with CSS Variables)
- **Date Handling**: date-fns 4.1.0
- **API Communication**: Fetch API with Server-Sent Events (SSE)

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js 4.18.2
- **Language**: TypeScript with ts-node
- **AI Integration**: OpenRouter API (OpenAI GPT-3.5-Turbo)
- **Database**: PostgreSQL 15 with pgVector
- **ORM**: pg-promise 11.5.0
- **HTTP Client**: Axios 1.6.0
- **CORS**: cors 2.8.5

## 📡 API Integration

### OpenRouter Integration

The backend connects to OpenRouter API for AI-powered weather responses:

**Endpoint**: `https://openrouter.ai/api/v1/chat/completions`

**Features**:
- Uses OpenAI GPT-3.5-Turbo model
- Natural language weather information
- Conversational responses

### Backend API Endpoint

```
POST http://localhost:3001/api/agents/weatherAgent/stream
```

### Build for Production
npm run build
Output: `dist/` folder

### Preview Production Build
npm run preview

### Streaming Flow

1. User sends message through chat interface
2. Frontend creates request with message and thread ID
3. Backend receives request and validates OpenRouter API key
4. Message stored in PostgreSQL database
5. OpenRouter API called with system prompt and message history
6. Response streamed back as SSE events
7. UI updates progressively as data arrives
8. Assistant response stored in database
9. Stream completes with `[DONE]` marker

## License

This project is created for educational purposes.

**Built with ❤️ by Vibhasha Nagvekar**