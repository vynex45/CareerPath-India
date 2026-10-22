# Local development

## Run the website

1. Install dependencies with `npm install` if needed.
2. Keep the existing Supabase URL and publishable key in `.env`. They are used by sign-in and database-backed features; do not replace them with an AI key.
3. Start the app with `npm run dev`.

Careers, colleges, and exams have built-in reference catalogs, so those pages still render when the database is empty or unreachable. Login, saved items, community, and other user-specific features still need a working Supabase project and its existing migrations.

## Use the Gemini API

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey), then add it to `.env`:

```dotenv
AI_PROVIDER=gemini
GEMINI_API_KEY=your-private-key
GEMINI_MODEL=gemini-3.8-flash
```

Restart `npm run dev` after changing `.env`. The key is read only by the server-side AI provider. Keep it unprefixed (never `VITE_GEMINI_API_KEY`) and out of source files. The current Gemini model name is configurable with `GEMINI_MODEL`.

## Run AI locally without an API key

Install Ollama from [ollama.com](https://ollama.com), then download the small Gemma model and start the local Ollama service:

```powershell
ollama pull gemma3:1b
ollama serve
```

Keep these settings in `.env` (they are also in `.env.example`):

```dotenv
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434/v1
OLLAMA_MODEL=gemma3:1b
AI_REQUEST_TIMEOUT_MS=120000
```

Restart `npm run dev` after changing `.env`. Ollama runs the model on this computer, so no paid API key is required. Its first model download uses disk space and the computer’s CPU/GPU.

## Optional OpenAI API

OpenAI API usage is separate from a ChatGPT subscription and may incur charges. To use your own API account, store the key only in the server-side `.env` file and set `AI_PROVIDER=openai` and `OPENAI_MODEL` there. Never use a `VITE_` prefix for a secret. No key is included in the repository.

The app’s Lovable OAuth integration handles account sign-in; an OpenAI key cannot replace OAuth credentials. Keep the existing authentication setup as-is.

## Seed the reference database

The SQL migrations seed the local career, college, and exam catalogs while preserving rows already managed in the database:

- `supabase/migrations/20261020000000_seed_career_catalog.sql`
- `supabase/migrations/20261021000000_seed_reference_catalog.sql`

Regenerate them after updating the source catalogs with:

```powershell
npm run seed:careers
npm run seed:reference
```

Apply migrations only to the intended Supabase project. The current frontend URL and `supabase/config.toml` project ID do not match, so confirm the intended project before linking the Supabase CLI or applying migrations remotely.
