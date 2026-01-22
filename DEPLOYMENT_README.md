# Deployment Instructions

## Frontend (Vercel)

1. Connect your GitHub repository to Vercel.
2. Vercel will automatically detect the `vercel.json` configuration.
3. Set the environment variable:
   - `VITE_API_URL`: The URL of your deployed backend on Render.com (e.g., `https://your-backend.onrender.com`)

## Backend & Database (Render.com)

1. Connect your GitHub repository to Render.com.
2. Render.com will use the `render.yaml` configuration to deploy both the web service and PostgreSQL database.
3. Set the following secrets in Render.com dashboard:
   - `openrouter_api_key`: Your OpenRouter API key (get from https://openrouter.ai/keys)
   - `db_host`: Your database host (provided by Render)
   - `db_port`: Your database port (provided by Render)
   - `db_name`: Your database name (provided by Render)
   - `db_user`: Your database user (provided by Render)
   - `db_password`: Your database password (provided by Render)

## Local Development

- Frontend: `npm run dev` (runs on http://localhost:5173)
- Backend: `cd server && npm run dev` (runs on http://localhost:3001)

## Environment Variables

Create a `.env` file in the server directory for local development:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=weather_agent
DB_USER=your_user
DB_PASSWORD=your_password
```

## Notes

- The database uses pgvector extension for embeddings.
- Ensure your Render PostgreSQL instance has pgvector enabled.
- The frontend will use the deployed backend URL when `VITE_API_URL` is set.
