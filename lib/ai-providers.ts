import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Define the Interface
export interface AIProvider {
    name: string;
    generateContent(systemPrompt: string, userPrompt: string): Promise<string>;
}

// 2. Define the Providers
class OpenAIProvider implements AIProvider {
    private client: OpenAI;
    public name = "OpenAI";

    constructor(apiKey: string) {
        this.client = new OpenAI({ apiKey });
    }

    async generateContent(systemPrompt: string, userPrompt: string): Promise<string> {
        const completion = await this.client.chat.completions.create({
            model: "gpt-4o", // Or gpt-3.5-turbo if preferred, but gpt-4o is better for complex JSON
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: "json_object" }, // Ensure JSON output
        });
        return completion.choices[0].message.content || "";
    }
}

class DeepSeekProvider implements AIProvider {
    private client: OpenAI;
    public name = "DeepSeek";

    constructor(apiKey: string) {
        this.client = new OpenAI({
            apiKey,
            baseURL: "https://api.deepseek.com", // Verify this
        });
    }

    async generateContent(systemPrompt: string, userPrompt: string): Promise<string> {
        const completion = await this.client.chat.completions.create({
            model: "deepseek-chat", // Check exact model name
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: "json_object" },
        });
        return completion.choices[0].message.content || "";
    }
}

class GroqProvider implements AIProvider {
    private client: OpenAI;
    public name = "Groq";

    constructor(apiKey: string) {
        this.client = new OpenAI({
            apiKey,
            baseURL: "https://api.groq.com/openai/v1",
        });
    }

    async generateContent(systemPrompt: string, userPrompt: string): Promise<string> {
        // Groq often requires specific models like llama3-70b-8192 or similar
        // I'll use a strong model
        const completion = await this.client.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: "json_object" },
        });
        return completion.choices[0].message.content || "";
    }
}

class GeminiProvider implements AIProvider {
    private model: any;
    public name = "Gemini";

    constructor(apiKey: string) {
        const genAI = new GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async generateContent(systemPrompt: string, userPrompt: string): Promise<string> {
        const result = await this.model.generateContent([systemPrompt, userPrompt]);
        const response = await result.response;
        return response.text();
    }
}

// 3. Initialize Providers
const providers: AIProvider[] = [];

if (process.env.OPENAI_API_KEY) {
    providers.push(new OpenAIProvider(process.env.OPENAI_API_KEY));
}
if (process.env.DEEPSEEK_API_KEY) {
    providers.push(new DeepSeekProvider(process.env.DEEPSEEK_API_KEY));
}
if (process.env.GROQ_API_KEY) {
    providers.push(new GroqProvider(process.env.GROQ_API_KEY));
}
if (process.env.GEMINI_API_KEY) {
    providers.push(new GeminiProvider(process.env.GEMINI_API_KEY));
}

// 4. The Unified Function
export async function generateContentWithFallback(
    systemPrompt: string,
    userPrompt: string,
    preferredProvider: string = "Auto"
): Promise<{ content: string; provider: string }> {
    let lastError: any;
    let activeProviders = providers;

    if (preferredProvider && preferredProvider !== "Auto") {
        const specific = providers.find(p => p.name.toLowerCase() === preferredProvider.toLowerCase());
        if (!specific) {
            throw new Error(`Preferred provider '${preferredProvider}' is not configured or available.`);
        }
        activeProviders = [specific];
    }

    for (const provider of activeProviders) {
        try {
            console.log(`Attempting with ${provider.name}...`);
            const content = await provider.generateContent(systemPrompt, userPrompt);
            console.log(`Success with ${provider.name}`);
            return { content, provider: provider.name };
        } catch (error) {
            console.error(`Failed with ${provider.name}:`, error);
            lastError = error;
            // If manual selection, do not continue to next provider (we only have one in the list anyway)
        }
    }

    throw new Error(`Processing failed. Last error: ${lastError}`);
}
