# Deploying AI ADR Processor to Vercel

Since the project is already pushed to GitHub, the recommended way to deploy is via the Vercel Dashboard.

## Option 1: Vercel Dashboard (Recommended)
1.  Go to [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  Import from **GitHub**.
4.  Find `hanujii/ai-adr-processor` and click **Import**.
5.  **Configure Environment Variables**:
    *   Expand the "Environment Variables" section.
    *   Add the following keys (copy from your `.env.local`):
        *   `GEMINI_API_KEY`
        *   `OPENAI_API_KEY`
        *   `DEEPSEEK_API_KEY`
        *   `GROQ_API_KEY`
6.  Click **Deploy**.

## Option 2: Vercel CLI
If you prefer the command line:
1.  Run `npm install -g vercel` (if not installed).
2.  Run `vercel login`.
3.  Run `vercel link` to link the project.
4.  Run `vercel env pull .env.local` to sync envs (or add them manually).
5.  Run `vercel deploy`.

## Important Note on API Keys
Ensure you have sufficient quota/balance for the API keys (OpenAI/DeepSeek) or use the working Groq/Gemini keys.
